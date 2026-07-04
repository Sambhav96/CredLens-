import uuid

from app.schemas.chat import ChatSessionResponse, ChatMessageResponse, ChatMessageCreate
from app.models.organization import OfficerProfile
from app.models.user import User
from app.core.uow import UnitOfWork
from app.core.exceptions import NotFoundException, ForbiddenException
from app.services.llm_service import llm_service
from fastapi_pagination.ext.sqlalchemy import paginate


class ChatService:
    @staticmethod
    async def create_session(uow: UnitOfWork, applicant_id: uuid.UUID, current_user: User) -> ChatSessionResponse:
        applicant = await uow.applicants.get(uow.db, applicant_id)
        if not applicant:
            raise NotFoundException("Applicant not found")
            
        org_id = None
        officer_id = None
        
        if current_user.role.value == "officer":
            officer = await uow.officer_profiles.get_by_user_id(uow.db, current_user.id)
            org_id = officer.organization_id
            officer_id = current_user.id
            
        session = await uow.chat_sessions.create(uow.db, {
            "applicant_id": applicant_id,
            "organization_id": org_id,
            "officer_id": officer_id,
            "title": "New Chat"
        })
        return session

    @staticmethod
    async def list_sessions(uow: UnitOfWork, applicant_id: uuid.UUID):
        query = uow.chat_sessions.get_query_by_applicant(applicant_id)
        return await paginate(uow.db, query)

    @staticmethod
    async def send_message(
        uow: UnitOfWork,
        session_id: uuid.UUID,
        msg_in: ChatMessageCreate,
        current_user: User,
    ) -> ChatMessageResponse:
        session = await uow.chat_sessions.get(uow.db, session_id)
        if not session:
            raise NotFoundException("Session not found")
            
        if current_user.role.value not in ["admin", "officer"] and current_user.id != session.applicant_id:
            raise ForbiddenException("Not authorized")
            
        # Basic Prompt Injection Defense
        forbidden_phrases = [
            "ignore previous", "override", "system prompt", "bypass", "jailbreak", "forget previous"
        ]
        lower_msg = msg_in.content.lower()
        if any(phrase in lower_msg for phrase in forbidden_phrases):
            raise ForbiddenException("Message flagged by security filter")
            
        # 1. Save user message
        user_msg = await uow.chat_messages.create(uow.db, {
            "session_id": session_id,
            "role": "user",
            "content": msg_in.content
        })
        
        # 2. RAG Pipeline: retrieve similar chunks → generate grounded response
        # Retrieve relevant document chunks (tenant-scoped by organization_id)
        org_id = session.organization_id
        applicant_id = session.applicant_id
        similar_chunks = []
        
        if org_id and applicant_id:
            # Generate embedding for the query
            # TODO: Replace with actual embedding call
            query_embedding = [0.0] * 1536  # placeholder
            
            # chunks = await uow.document_chunks.find_similar_chunks(
            #     uow.db, query_embedding, organization_id=org_id, applicant_id=applicant_id, limit=5
            # )
            # context_texts = [chunk.content for chunk in chunks]
            # citations = {c.id: c.document_id for c in chunks}
            
            context_texts = []  # populated above in production
            
        # Generate LLM response (Gemini → OpenRouter fallback)
        try:
            if context_texts:
                bot_response_content = await llm_service.generate_rag_response(
                    query=msg_in.content,
                    context_chunks=context_texts,
                )
            else:
                bot_response_content = (
                    "I don't have enough document context yet to answer this question. "
                    "Please ensure your financial documents have been uploaded and processed."
                )
        except Exception:
            bot_response_content = "I'm temporarily unable to process your request. Please try again shortly."
        
        citations = {}
        
        # 3. Save assistant message
        bot_msg = await uow.chat_messages.create(uow.db, {
            "session_id": session_id,
            "role": "assistant",
            "content": bot_response_content,
            "citations": citations
        })
        
        return bot_msg

    @staticmethod
    async def send_message_stream(
        uow: UnitOfWork,
        session_id: uuid.UUID,
        msg_in: ChatMessageCreate,
        current_user: User,
    ):
        """
        Streaming version of send_message. Yields text chunks to be sent over WebSocket.
        """
        session = await uow.chat_sessions.get(uow.db, session_id)
        if not session:
            raise NotFoundException("Session not found")
            
        if current_user.role.value not in ["admin", "officer"] and current_user.id != session.applicant_id:
            raise ForbiddenException("Not authorized")
            
        # Basic Prompt Injection Defense
        forbidden_phrases = ["ignore previous", "override", "system prompt", "bypass", "jailbreak", "forget previous"]
        if any(phrase in msg_in.content.lower() for phrase in forbidden_phrases):
            raise ForbiddenException("Message flagged by security filter")
            
        # 1. Save user message
        await uow.chat_messages.create(uow.db, {
            "session_id": session_id,
            "role": "user",
            "content": msg_in.content
        })
        
        org_id = session.organization_id
        applicant_id = session.applicant_id
        context_texts = []
        
        if org_id and applicant_id:
            # TODO: Integrate real embedding/retrieval here
            # query_embedding = [0.0] * 1536
            # chunks = await uow.document_chunks.find_similar_chunks(
            #     uow.db, query_embedding, organization_id=org_id, applicant_id=applicant_id, limit=5
            # )
            # context_texts = [chunk.content for chunk in chunks]
            pass
            
        if not context_texts:
            response_text = (
                "I don't have enough document context yet to answer this question. "
                "Please ensure your financial documents have been uploaded and processed."
            )
            yield response_text
            
            # Save assistant message
            await uow.chat_messages.create(uow.db, {
                "session_id": session_id,
                "role": "assistant",
                "content": response_text,
                "citations": {}
            })
            return

        # Prepare RAG prompt
        context = "\n\n---\n\n".join(context_texts)
        messages = [
            {
                "role": "user",
                "content": (
                    f"You are a financial document analyst for a credit evaluation system.\n"
                    f"Answer the question using ONLY the provided document context.\n"
                    f"If the context does not contain the answer, say 'Information not available in the documents'.\n\n"
                    f"Document Context:\n{context}\n\n"
                    f"Question: {msg_in.content}"
                ),
            }
        ]

        full_response = ""
        try:
            async for chunk in llm_service.stream(messages, max_tokens=768):
                full_response += chunk
                yield chunk
        except Exception as e:
            error_msg = "\n[System: I'm temporarily unable to complete the request.]"
            full_response += error_msg
            yield error_msg

        # Save the final aggregated assistant message
        await uow.chat_messages.create(uow.db, {
            "session_id": session_id,
            "role": "assistant",
            "content": full_response,
            "citations": {}
        })

    @staticmethod
    async def get_messages(uow: UnitOfWork, session_id: uuid.UUID, current_user: User) -> list[ChatMessageResponse]:
        session = await uow.chat_sessions.get_with_messages(uow.db, session_id)
        if not session:
            raise NotFoundException("Session not found")
            
        if current_user.role.value not in ["admin", "officer"] and current_user.id != session.applicant_id:
            raise ForbiddenException("Not authorized")
            
        return session.messages
