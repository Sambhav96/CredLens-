class DomainException(Exception):
    def __init__(self, detail: str):
        self.detail = detail
        super().__init__(detail)

class NotFoundException(DomainException):
    pass

class UnauthorizedException(DomainException):
    pass

class ForbiddenException(DomainException):
    pass

class BadRequestException(DomainException):
    pass
