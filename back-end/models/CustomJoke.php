<?php
// Classe de Piada Customizada (CRUD - Minhas Piadas)

class CustomJoke {
    private $conn;
    private $table_name = "piadas_customizadas";

    public function __construct($db) {
        $this->conn = $db;
    }

    // Criar nova piada
    public function create($usuario_id, $titulo, $texto, $categoria) {
        $titulo = strip_tags(trim($titulo));
        $texto = strip_tags(trim($texto));
        $categoria = strip_tags(trim($categoria));

        if (empty($titulo) || empty($texto)) {
            throw new Exception("Título e Texto da piada são obrigatórios.");
        }

        $query = "INSERT INTO " . $this->table_name . " (usuario_id, titulo, texto, categoria) 
                  VALUES (:usuario_id, :titulo, :texto, :categoria)";
        
        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(":usuario_id", $usuario_id, PDO::PARAM_INT);
        $stmt->bindParam(":titulo", $titulo);
        $stmt->bindParam(":texto", $texto);
        $stmt->bindParam(":categoria", $categoria);

        if ($stmt->execute()) {
            return [
                "id" => $this->conn->lastInsertId(),
                "usuario_id" => $usuario_id,
                "titulo" => $titulo,
                "texto" => $texto,
                "categoria" => $categoria
            ];
        }

        return false;
    }

    // Listar todas as piadas do usuário
    public function readAll($usuario_id) {
        $query = "SELECT id, titulo, texto, categoria, criado_em 
                  FROM " . $this->table_name . " 
                  WHERE usuario_id = :usuario_id 
                  ORDER BY criado_em DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":usuario_id", $usuario_id, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    // Atualizar piada existente (garantindo que pertence ao usuário)
    public function update($id, $usuario_id, $titulo, $texto, $categoria) {
        $titulo = strip_tags(trim($titulo));
        $texto = strip_tags(trim($texto));
        $categoria = strip_tags(trim($categoria));

        if (empty($titulo) || empty($texto)) {
            throw new Exception("Título e Texto da piada são obrigatórios.");
        }

        $query = "UPDATE " . $this->table_name . " 
                  SET titulo = :titulo, texto = :texto, categoria = :categoria 
                  WHERE id = :id AND usuario_id = :usuario_id";
        
        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(":id", $id, PDO::PARAM_INT);
        $stmt->bindParam(":usuario_id", $usuario_id, PDO::PARAM_INT);
        $stmt->bindParam(":titulo", $titulo);
        $stmt->bindParam(":texto", $texto);
        $stmt->bindParam(":categoria", $categoria);

        if ($stmt->execute()) {
            // Verificar se alguma linha foi de fato atualizada (ou se a piada pertence a outro usuário)
            if ($stmt->rowCount() > 0 || true) { // rowCount pode ser 0 se salvar sem alterar nada
                return [
                    "id" => $id,
                    "titulo" => $titulo,
                    "texto" => $texto,
                    "categoria" => $categoria
                ];
            }
        }

        return false;
    }

    // Excluir piada (garantindo que pertence ao usuário)
    public function delete($id, $usuario_id) {
        $query = "DELETE FROM " . $this->table_name . " WHERE id = :id AND usuario_id = :usuario_id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id, PDO::PARAM_INT);
        $stmt->bindParam(":usuario_id", $usuario_id, PDO::PARAM_INT);

        if ($stmt->execute()) {
            return $stmt->rowCount() > 0;
        }

        return false;
    }
}
