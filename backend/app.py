from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
from functools import wraps
from dotenv import load_dotenv
from datetime import datetime, timedelta, timezone
import jwt
import time
import sqlite3
import os
import bcrypt

load_dotenv()
app = Flask(__name__)
app.config["SECRET_KEY"] = ""
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, os.getenv("DATABASE_PATH", "database.db"))
UPLOAD_FOLDER = os.path.join(BASE_DIR, os.getenv("UPLOAD_FOLDER", "uploads"))
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

app.config["SECRET_KEY"] = os.getenv("SECRET_KEY")

def criar_tabelas():
    
    conexao = sqlite3.connect(DB_PATH)
    cursor = conexao.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            senha TEXT NOT NULL,
            role TEXT NOT NULL
        )
    """)
    
    cursor.execute(""" 
        CREATE TABLE IF NOT EXISTS produtos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT UNIQUE NOT NULL,
            descricao TEXT,
            preco REAL NOT NULL,
            imagem TEXT
        )
    """)

    # Migração: se a tabela "produtos" já existia (de uma versão anterior do app)
    # sem a coluna "imagem", adiciona ela agora sem perder os dados já cadastrados.
    cursor.execute("PRAGMA table_info(produtos)")
    colunas_produtos = [coluna[1] for coluna in cursor.fetchall()]
    if "imagem" not in colunas_produtos:
        cursor.execute("ALTER TABLE produtos ADD COLUMN imagem TEXT")
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS gatos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            idade_meses INTEGER,
            observacao TEXT,
            
            sexo TEXT NOT NULL
            CHECK(sexo IN ('Macho', 'Fêmea')),
            
            castrado TEXT NOT NULL
            CHECK(castrado IN ('Castrado', 'Não castrado', 'Castração garantida')),
            
            nivel_brincalhao INTEGER NOT NULL 
            CHECK(nivel_brincalhao BETWEEN 1 AND 5),
            
            nivel_sociavel INTEGER NOT NULL 
            CHECK(nivel_sociavel BETWEEN 1 AND 5),
            
            nivel_carinhoso INTEGER NOT NULL 
            CHECK(nivel_carinhoso BETWEEN 1 AND 5),
            
            status TEXT NOT NULL
            CHECK(status IN ('Disponível', 'Adotado', 'Reservado')),
            
            imagem TEXT NOT NULL
        )
    """)
    
    conexao.commit()
    conexao.close()
    
def criar_admin_padrao():
    conexao = sqlite3.connect(DB_PATH)
    cursor = conexao.cursor()

    email_admin = "admin@miaucafe.com"
    senha_admin = "admin"

    cursor.execute("""
        SELECT id FROM usuarios
        WHERE email = ?
    """, (email_admin,))

    admin_existe = cursor.fetchone()

    if not admin_existe:
        senha_hash = bcrypt.hashpw(
            senha_admin.encode("utf-8"),
            bcrypt.gensalt()
        ).decode("utf-8")

        cursor.execute("""
            INSERT INTO usuarios (
                email,
                senha,
                role
            )
            VALUES (?, ?, ?)
        """, (
            email_admin,
            senha_hash,
            "ADMIN"
        ))

        conexao.commit()

        print("Admin criado com sucesso!")

    conexao.close()


criar_tabelas()
criar_admin_padrao()

def admin_required(f):

    @wraps(f)
    def decorated(*args, **kwargs):

        auth_header = request.headers.get("Authorization")

        if not auth_header:
            return jsonify({
                "mensagem":
                "Token não enviado"
            }), 401

        try:
            token = auth_header.split(
                " "
            )[1]

            dados = jwt.decode(
                token, app.config["SECRET_KEY"], algorithms=["HS256"]
            )

            if dados["role"] != "ADMIN":
                return jsonify({
                    "mensagem":
                    "Acesso negado"
                }), 403

        except Exception:
            return jsonify({
                "mensagem":
                "Token inválido"
            }), 401

        return f(*args, **kwargs)

    return decorated

@app.route("/usuarios", methods=["POST"])
def cadastrar_usuario():
    dados = request.get_json()
    
    email = dados.get("email")
    senha = dados.get("senha")
    role  = dados.get("role")
    
    senha_hash = bcrypt.hashpw(
        senha.encode('utf-8'), 
        bcrypt.gensalt()
    ).decode('utf-8')

    conexao = sqlite3.connect(DB_PATH)
    cursor  = conexao.cursor()

    try:
        
        cursor.execute("""
            INSERT INTO usuarios (email, senha, role)
            VALUES (?, ?, ?)
        """, (email, senha_hash, role))
        
        conexao.commit()
        
        resposta = {"mensagem": "Usuário cadastrado com sucesso!"}
        
    except sqlite3.IntegrityError: resposta = {"mensagem": "Erro: Email já cadastrado."}
    
    conexao.close()
    return jsonify(resposta)

@app.route("/produtos", methods=["POST"])
@admin_required
def cadastrar_produto():
    nome = request.form.get("nome")
    descricao = request.form.get("descricao")
    preco = request.form.get("preco")
    arquivo = request.files.get("imagem")

    imagem_path = None

    if arquivo:
        nome_seguro = secure_filename(arquivo.filename)
        nome_final = (f"{int(time.time())}_{nome_seguro}")
        caminho_arquivo = os.path.join(app.config["UPLOAD_FOLDER"], nome_final)
        arquivo.save(caminho_arquivo)
        imagem_path = (f"/uploads/{nome_final}")

    conexao = sqlite3.connect(DB_PATH)
    cursor  = conexao.cursor()
    
    try:
        cursor.execute("""
            INSERT INTO produtos (nome, descricao, preco, imagem)
            VALUES (?, ?, ?, ?)
        """, (nome, descricao, preco, imagem_path))

        conexao.commit()
        conexao.close()
        
        resposta = {"mensagem": "Produto cadastrado com sucesso!"}

    except sqlite3.IntegrityError: resposta = ({"mensagem": "Erro: Produto já cadastrado."}),409

    return jsonify(resposta)

@app.route("/produtos", methods=["GET"])
def listar_produtos():
    nome = request.args.get("nome")

    conexao = sqlite3.connect(DB_PATH)
    cursor = conexao.cursor()

    try:
        query = "SELECT * FROM produtos"
        parametros = []

        if nome:
            query += " WHERE nome LIKE ?"
            parametros.append(f"%{nome}%")
            
        query += " ORDER BY nome COLLATE NOCASE ASC"

        cursor.execute(query, parametros)

        produtos = cursor.fetchall()

        lista_produtos = []

        for produto in produtos:
            lista_produtos.append({
                "id": produto[0],
                "nome": produto[1],
                "descricao": produto[2],
                "preco": produto[3],
                "imagem": produto[4]
            })

        resposta = lista_produtos

    except Exception as erro:
        resposta = {
            "mensagem": "Erro ao listar produtos.",
            "erro": str(erro)
        }

    finally:
        conexao.close()

    return jsonify(resposta)

@app.route("/produtos/<int:id>", methods=["GET"])
def buscar_produto(id):

    conexao = sqlite3.connect(DB_PATH)
    cursor = conexao.cursor()

    cursor.execute("""
        SELECT * FROM produtos
        WHERE id = ?
    """, (id,))

    produto = cursor.fetchone()

    conexao.close()

    if not produto:
        return jsonify({"mensagem": "Produto não encontrado"}), 404

    return jsonify({
        "id": produto[0],
        "nome": produto[1],
        "descricao": produto[2],
        "preco": produto[3],
        "imagem": produto[4]
    })

@app.route("/produtos/<int:id>", methods=["PUT"])
@admin_required
def editar_produto(id):

    nome = request.form.get("nome")
    descricao = request.form.get("descricao")
    preco = request.form.get("preco")

    conexao = sqlite3.connect(DB_PATH)
    cursor = conexao.cursor()

    # Mantém a imagem atual a menos que uma nova seja enviada
    cursor.execute("""
        SELECT imagem FROM produtos
        WHERE id = ?
    """, (id,))

    produto_atual = cursor.fetchone()
    imagem_path = produto_atual[0] if produto_atual else None

    arquivo = request.files.get("imagem")

    if arquivo:
        nome_seguro = secure_filename(arquivo.filename)
        nome_final = (f"{int(time.time())}_{nome_seguro}")
        caminho_arquivo = os.path.join(app.config["UPLOAD_FOLDER"], nome_final)
        arquivo.save(caminho_arquivo)
        imagem_path = (f"/uploads/{nome_final}")

    try:
        cursor.execute("""
            UPDATE produtos
            SET
                nome = ?, descricao = ?, preco = ?, imagem = ?
            WHERE id = ?
        """, (
            nome, descricao, preco, imagem_path, id
        ))

        conexao.commit()

        resposta = {"mensagem": "Produto atualizado com sucesso!"}

    except sqlite3.IntegrityError:
        resposta = {"mensagem": "Erro ao atualizar produto."}

    finally:
        conexao.close()

    return jsonify(resposta)

@app.route("/produtos/<int:id>", methods=["DELETE"])
@admin_required
def excluir_produto(id):

    conexao = sqlite3.connect(DB_PATH)
    cursor = conexao.cursor()

    cursor.execute("""
        SELECT id FROM produtos
        WHERE id = ?
    """, (id,))

    produto = cursor.fetchone()

    if not produto:
        conexao.close()

        return jsonify({"mensagem": "Produto não encontrado"}), 404

    cursor.execute("""
        DELETE FROM produtos
        WHERE id = ?
    """, (id,))

    conexao.commit()
    conexao.close()

    return jsonify({"mensagem": "Produto excluído com sucesso!"})

@app.route("/gatos", methods=["POST"])
@admin_required
def cadastrar_gato():

    nome = request.form.get("nome")
    idade_meses = request.form.get("idade")
    observacao = request.form.get("observacao")
    sexo = request.form.get("sexo")
    castrado = request.form.get("castrado")
    nivel_brincalhao = request.form.get("nivel_brincalhao")
    nivel_sociavel = request.form.get("nivel_sociavel")
    nivel_carinhoso = request.form.get("nivel_carinhoso")
    status = request.form.get("status")
    arquivo = request.files.get("imagem")

    imagem_path = None
    
    if not arquivo:
        return jsonify({"mensagem": "Imagem é obrigatória."})
    
    if arquivo:
        nome_seguro = secure_filename(arquivo.filename)
        nome_final = (f"{int(time.time())}_{nome_seguro}")
        caminho_arquivo = os.path.join(app.config["UPLOAD_FOLDER"], nome_final)
        arquivo.save(caminho_arquivo)
        imagem_path = (f"/uploads/{nome_final}")
    
    conexao = sqlite3.connect(DB_PATH)
    cursor = conexao.cursor()

    try:
        cursor.execute("""
            INSERT INTO gatos (nome, idade_meses, observacao, sexo, castrado, nivel_brincalhao, nivel_sociavel, nivel_carinhoso, status, imagem)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (nome, idade_meses, observacao, sexo, castrado, nivel_brincalhao, nivel_sociavel, nivel_carinhoso, status, imagem_path))

        conexao.commit()

        resposta = {
            "mensagem": "Gato cadastrado com sucesso!"
        }

    except sqlite3.IntegrityError: resposta = {"mensagem": "Erro ao cadastrar gato."}

    finally:
        conexao.close()

    return jsonify(resposta)

@app.route("/gatos/<int:id>", methods=["PUT"])
@admin_required
def editar_gato(id):

    nome = request.form.get("nome")
    idade_meses = request.form.get("idade")
    observacao = request.form.get("observacao")
    sexo = request.form.get("sexo")
    castrado = request.form.get("castrado")
    nivel_brincalhao = request.form.get("nivel_brincalhao")
    nivel_sociavel = request.form.get("nivel_sociavel")
    nivel_carinhoso = request.form.get("nivel_carinhoso")
    status = request.form.get("status")

    conexao = sqlite3.connect(DB_PATH)
    cursor = conexao.cursor()

    cursor.execute("""
        SELECT imagem FROM gatos
        WHERE id = ?
    """, (id,))

    gato = cursor.fetchone()

    imagem_path = gato[0]

    arquivo = request.files.get("imagem")

    if arquivo:
        nome_seguro = secure_filename(arquivo.filename)
        nome_final = (f"{int(time.time())}_" f"{nome_seguro}")
        caminho = os.path.join(app.config["UPLOAD_FOLDER"], nome_final)
        arquivo.save(caminho)
        imagem_path = (f"/uploads/{nome_final}")

    cursor.execute("""
        UPDATE gatos
        SET
            nome = ?, idade_meses = ?, observacao = ?, sexo = ?, castrado = ?, 
            nivel_brincalhao = ?, nivel_sociavel = ?, nivel_carinhoso = ?,status = ?, imagem = ?
        WHERE id = ?
    """, (
        nome, idade_meses, observacao, sexo, castrado,
        nivel_brincalhao, nivel_sociavel, nivel_carinhoso, status, imagem_path, id
    ))

    conexao.commit()
    conexao.close()

    return jsonify({"mensagem": "Gato atualizado com sucesso!"})

@app.route("/gatos", methods=["GET"])
def listar_gatos():
    nome = request.args.get("nome")
    status = request.args.get("status")

    conexao = sqlite3.connect(DB_PATH)
    cursor = conexao.cursor()

    try:
        query = "SELECT * FROM gatos WHERE 1=1"
        parametros = []

        if nome:
            query += " AND nome LIKE ?"
            parametros.append(f"%{nome}%")

        if status:
            query += " AND status = ?"
            parametros.append(status)
            
        query += " ORDER BY nome COLLATE NOCASE ASC"

        cursor.execute(query, parametros)

        gatos = cursor.fetchall()

        lista_gatos = []

        for gato in gatos:
            lista_gatos.append({
                "id": gato[0],
                "nome": gato[1],
                "idade_meses": gato[2],
                "observacao": gato[3],
                "sexo": gato[4],
                "castrado": gato[5],
                "nivel_brincalhao": gato[6],
                "nivel_sociavel": gato[7],
                "nivel_carinhoso": gato[8],
                "status": gato[9],
                "imagem": gato[10]
            })

        resposta = lista_gatos

    except Exception as erro: resposta = {"mensagem": "Erro ao listar gatos.", "erro": str(erro)}

    finally:
        conexao.close()

    return jsonify(resposta)

@app.route("/gatos/<int:id>", methods=["GET"])
def buscar_gato(id):

    conexao = sqlite3.connect(DB_PATH)
    cursor = conexao.cursor()

    cursor.execute("""
        SELECT * FROM gatos
        WHERE id = ?
    """, (id,))

    gato = cursor.fetchone()

    conexao.close()

    if not gato:
        return jsonify({
            "mensagem":
            "Gato não encontrado"
        }), 404

    return jsonify({
        "id": gato[0],
        "nome": gato[1],
        "idade_meses": gato[2],
        "observacao": gato[3],
        "sexo": gato[4],
        "castrado": gato[5],
        "nivel_brincalhao": gato[6],
        "nivel_sociavel": gato[7],
        "nivel_carinhoso": gato[8],
        "status": gato[9],
        "imagem": gato[10]
    })

@app.route("/uploads/<filename>")
def uploaded_file(filename):
    return send_from_directory(
        app.config["UPLOAD_FOLDER"],
        filename
    )

@app.route("/gatos/<int:id>", methods=["DELETE"])
@admin_required
def excluir_gato(id):

    conexao = sqlite3.connect(DB_PATH)
    cursor = conexao.cursor()

    cursor.execute("""
        SELECT imagem FROM gatos
        WHERE id = ?
    """, (id,))

    gato = cursor.fetchone()

    if not gato:
        conexao.close()

        return jsonify({"mensagem": "Gato não encontrado"}), 404

    imagem = gato[0]

    cursor.execute("""
        DELETE FROM gatos
        WHERE id = ?
    """, (id,))

    conexao.commit()
    conexao.close()

    if imagem:
        caminho = os.path.join(BASE_DIR, imagem.lstrip("/"))

        if os.path.exists(caminho):
            os.remove(caminho)

    return jsonify({"mensagem": "Gato excluído com sucesso!"})

@app.route("/login", methods=["POST"])
def login():

    dados = request.get_json()

    email = dados.get("email")
    senha = dados.get("senha")

    conexao = sqlite3.connect(DB_PATH)
    cursor = conexao.cursor()

    cursor.execute("""
        SELECT id, email, senha, role
        FROM usuarios
        WHERE email = ?
    """, (email,))

    usuario = cursor.fetchone()

    conexao.close()

    if not usuario:
        return jsonify({
            "mensagem":
            "Credenciais inválidas"
        }), 401

    senha_correta = bcrypt.checkpw(
        senha.encode("utf-8"),
        usuario[2].encode("utf-8")
    )

    if not senha_correta:
        return jsonify({
            "mensagem":
            "Credenciais inválidas"
        }), 401

    token = jwt.encode({
        "id": usuario[0],
        "email": usuario[1],
        "role": usuario[3],
        # Sem isso, o token nunca expirava — agora vale por 7 dias.
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    },
    app.config["SECRET_KEY"],
    algorithm="HS256")

    return jsonify({
        "token": token,
        "usuario": {
            "id": usuario[0],
            "email": usuario[1],
            "role": usuario[3]
        }
    })
    
if __name__ == "__main__":
    app.run(host="0.0.0.0", debug=True)
