from sqlalchemy import Column, ForeignKey, Integer, String # type: ignore
from config.database import Base


class CredencialCliente(Base):
    __tablename__ = "credencial_cliente"

    matricula = Column(Integer, ForeignKey("cliente.matricula"), primary_key=True)
    password_hash = Column(String(255), nullable=False)
