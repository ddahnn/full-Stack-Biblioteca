from pydantic import BaseModel, Field # type: ignore
from typing import Optional

class ClienteBase(BaseModel):
    nome: str
    telefone:str

class ClienteCreate(ClienteBase):
    senha: Optional[str] = Field(default=None, min_length=8)

class ClienteLogin(BaseModel):
    matricula: int
    senha: str = Field(min_length=1)

class ClienteUpdate(BaseModel):
    nome:Optional[str] = None
    telefone:Optional[str] = None

class ClienteResponse(ClienteBase):
    matricula:int

    class Config:
        from_attributes = True