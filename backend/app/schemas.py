from typing import Annotated

from pydantic import BaseModel, EmailStr, Field, ConfigDict, StringConstraints

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]

class UserCreate(BaseModel):
    name: Name  
    email: EmailStr
    password: str = Field(min_length=3, max_length=128)

class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=3, max_length=128)

class UserOut(BaseModel):
    model_config = ConfigDict(from_attribute=True)

    id: int
    name: str
    email: EmailStr

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"