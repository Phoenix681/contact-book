from typing import Annotated, Literal
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, ConfigDict, StringConstraints, field_validator

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]

class UserCreate(BaseModel):
    name: Name  
    email: EmailStr
    password: str = Field(min_length=3, max_length=128)

class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=3, max_length=128)

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

Category = Literal["family", "friend", "colleague", "other"]
Phone = Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^\+?\d{7,15}$")]
Company = Annotated[str, StringConstraints(strip_whitespace=True, max_length=100)]

class ContactCreate(BaseModel):
    name: Name
    email: EmailStr | None = None
    phone: Phone | None = None
    company: Company | None = None
    category: Category = "other"

class ContactUpdate(BaseModel):
    name: Name | None = None
    email: EmailStr | None = None
    phone: Phone | None = None
    company: Company | None = None
    category: Category | None = None

    @field_validator("name","category")
    @classmethod
    def not_null(cls, v):
        if v is None:
            raise ValueError("Field cannot be null")
        return v

class ContactOut(ContactCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime