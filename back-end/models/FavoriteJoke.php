<?php
// Classe de Piadas Favoritas (Favoritas da API + Notas/Comentários)

class FavoriteJoke {
    private $conn;
    private $table_name = "piadas_favoritas";

    public function __construct($db) {
        $this->conn = $db;
    }

    // Adiciona uma piada da API aos favoritos
    public function add($usuario_id, $joke_id, $tipo, $setup, $delivery, $piada, $categoria, $comentario = '') {
        $tipo = strip_tags(trim($tipo));
        $setup = $setup ? strip_tags(trim($setup)) : null;
        $delivery = $delivery ? strip_tags(trim($delivery)) : null;
        $piada = $piada ? strip_tags(trim($piada)) : null;
        $categoria = strip_tags(trim($categoria));
        $comentario = strip_tags(trim($comentario));

        // Verificar se já está nos favoritos deste usuário
        $query = "SELECT id FROM " . $this->table_name . " WHERE usuario_id = :usuario_id AND joke_id = :joke_id LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":usuario_id", $usuario_id, PDO::PARAM_INT);
        $stmt->bindParam(":joke_id", $joke_id, PDO::PARAM_INT);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            throw new Exception("Esta piada já está na sua lista de favoritas.");
        }

        // Inserir favorito
        $query = "INSERT INTO " . $this->table_name . " (usuario_id, joke_id, tipo, setup, delivery, piada, categoria, comentario) 
                  VALUES (:usuario_id, :joke_id, :tipo, :setup, :delivery, :piada, :categoria, :comentario)";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":usuario_id", $usuario_id, PDO::PARAM_INT);
        $stmt->bindParam(":joke_id", $joke_id, PDO::PARAM_INT);
        $stmt->bindParam(":tipo", $tipo);
        $stmt->bindParam(":setup", $setup);
        $stmt->bindParam(":delivery", $delivery);
        $stmt->bindParam(":piada", $piada);
        $stmt->bindParam(":categoria", $categoria);
        $stmt->bindParam(":comentario", $comentario);

        if ($stmt->execute()) {
            return [
                "id" => $this->conn->lastInsertId(),
                "usuario_id" => $usuario_id,
                "joke_id" => $joke_id,
                "tipo" => $tipo,
                "setup" => $setup,
                "delivery" => $delivery,
                "piada" => $piada,
                "categoria" => $categoria,
                "comentario" => $comentario
            ];
        }

        return false;
    }

    // Listar todas as favoritas do usuário
    public function readAll($usuario_id) {
        $query = "SELECT id, joke_id, tipo, setup, delivery, piada, categoria, comentario, criado_em 
                  FROM " . $this->table_name . " 
                  WHERE usuario_id = :usuario_id 
                  ORDER BY criado_em DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":usuario_id", $usuario_id, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    // Atualizar o comentário/nota de uma piada favorita (CRUD de comentários)
    public function updateComment($id, $usuario_id, $comentario) {
        $comentario = strip_tags(trim($comentario));

        $query = "UPDATE " . $this->table_name . " 
                  SET comentario = :comentario 
                  WHERE id = :id AND usuario_id = :usuario_id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id, PDO::PARAM_INT);
        $stmt->bindParam(":usuario_id", $usuario_id, PDO::PARAM_INT);
        $stmt->bindParam(":comentario", $comentario);

        if ($stmt->execute()) {
            return [
                "id" => $id,
                "comentario" => $comentario
            ];
        }

        return false;
    }

    // Remover piada dos favoritos
    public function remove($id, $usuario_id) {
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
