from sqlalchemy.orm import Session
from fastapi import HTTPException
from modules.Cliente import Cliente
from modules.CredencialCliente import CredencialCliente
from schemas.cliente_schema import ClienteCreate, ClienteLogin, ClienteUpdate
from security.passwords import hash_password, verify_password

def criar_Cliente(db:Session, cliente:ClienteCreate):
    dados_cliente = cliente.dict(exclude={"senha"})
    novo_cli = Cliente(**dados_cliente)
    db.add(novo_cli)
    if cliente.senha:
        db.flush()
        db.add(
            CredencialCliente(
                matricula=novo_cli.matricula,
                password_hash=hash_password(cliente.senha),
            )
        )
    db.commit()
    db.refresh(novo_cli)
    return novo_cli

def autenticar_cliente(db:Session, credenciais:ClienteLogin):
    cliente = buscar_Cliente(db, credenciais.matricula)
    credencial = (
        db.query(CredencialCliente)
        .filter(CredencialCliente.matricula == credenciais.matricula)
        .first()
    )
    if not cliente or not credencial or not verify_password(
        credenciais.senha, credencial.password_hash
    ):
        raise HTTPException(status_code=401, detail="Matrícula ou senha inválida")

    return {
        "mensagem": "Login realizado com sucesso",
        "cliente": {"matricula": cliente.matricula, "nome": cliente.nome},
    }

def listar_Cliente(db:Session):
    return db.query(Cliente).all()

def buscar_Cliente(db:Session, matricula:int):
    return db.query(Cliente).filter(Cliente.matricula == matricula ).first()

def alterar_cadastro(db:Session, matricula:int, dados:ClienteUpdate):
    cliente = db.query(Cliente).filter(Cliente.matricula == matricula).first()
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente, não encontrado")
    dados_dict = dados.dict(exclude_unset=True)
    for campo, valor in dados_dict.items():
        setattr(cliente, campo, valor)
    db.commit()
    db.refresh(cliente)
    return cliente

def deletar_cliente(db:Session, matricula:int):
    cliente = db.query(Cliente).filter(Cliente.matricula == matricula).first()
    if cliente:
        db.delete(cliente)
        db.commit()
    return cliente