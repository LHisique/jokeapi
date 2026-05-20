<?php
// Roteador Unificado da API (JSON + CORS + Orientação a Objetos)

// Habilitar CORS para permitir chamadas do frontend React (Vite)
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Responder imediatamente a requisições de preflight (OPTIONS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Incluir conexões e classes
require_once __DIR__ . '/config/Database.php';
require_once __DIR__ . '/models/User.php';
require_once __DIR__ . '/models/CustomJoke.php';
require_once __DIR__ . '/models/FavoriteJoke.php';

// Inicializar banco de dados e conexão PDO
$database = new Database();
$db = $database->getConnection();

// Instanciar classes
$userModel = new User($db);
$customJokeModel = new CustomJoke($db);
$favoriteJokeModel = new FavoriteJoke($db);

// Identificar a ação solicitada
$action = isset($_GET['action']) ? $_GET['action'] : '';

// Ler dados do corpo da requisição (JSON)
$inputData = json_decode(file_get_contents("php://input"), true);
if (!$inputData) {
    $inputData = [];
}

try {
    switch ($action) {
        case 'status':
            echo json_encode(["status" => "ok", "message" => "API funcionando!"]);
            break;

        case 'register':
            if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
                throw new Exception("Método HTTP inválido.");
            }
            if (empty($inputData['nome']) || empty($inputData['email']) || empty($inputData['senha'])) {
                throw new Exception("Preencha todos os campos obrigatórios (nome, email, senha).");
            }
            $result = $userModel->register($inputData['nome'], $inputData['email'], $inputData['senha']);
            echo json_encode(["status" => "success", "message" => "Usuário registrado com sucesso!", "data" => $result]);
            break;

        case 'login':
            if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
                throw new Exception("Método HTTP inválido.");
            }
            if (empty($inputData['email']) || empty($inputData['senha'])) {
                throw new Exception("E-mail e senha são obrigatórios.");
            }
            $result = $userModel->login($inputData['email'], $inputData['senha']);
            if ($result) {
                echo json_encode(["status" => "success", "message" => "Login realizado com sucesso!", "data" => $result]);
            } else {
                http_response_code(401);
                echo json_encode(["status" => "error", "message" => "E-mail ou senha incorretos."]);
            }
            break;

        // CRUD - Minhas Piadas Customizadas
        case 'list_custom_jokes':
            $usuario_id = isset($_GET['usuario_id']) ? intval($_GET['usuario_id']) : 0;
            if ($usuario_id <= 0) {
                throw new Exception("ID de usuário inválido.");
            }
            $jokes = $customJokeModel->readAll($usuario_id);
            echo json_encode(["status" => "success", "data" => $jokes]);
            break;

        case 'create_custom_joke':
            if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
                throw new Exception("Método HTTP inválido.");
            }
            if (empty($inputData['usuario_id']) || empty($inputData['titulo']) || empty($inputData['texto'])) {
                throw new Exception("Campos obrigatórios ausentes.");
            }
            $categoria = isset($inputData['categoria']) ? $inputData['categoria'] : 'Geral';
            $result = $customJokeModel->create($inputData['usuario_id'], $inputData['titulo'], $inputData['texto'], $categoria);
            echo json_encode(["status" => "success", "message" => "Piada criada com sucesso!", "data" => $result]);
            break;

        case 'update_custom_joke':
            if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
                throw new Exception("Método HTTP inválido.");
            }
            if (empty($inputData['id']) || empty($inputData['usuario_id']) || empty($inputData['titulo']) || empty($inputData['texto'])) {
                throw new Exception("Campos obrigatórios ausentes.");
            }
            $categoria = isset($inputData['categoria']) ? $inputData['categoria'] : 'Geral';
            $result = $customJokeModel->update($inputData['id'], $inputData['usuario_id'], $inputData['titulo'], $inputData['texto'], $categoria);
            if ($result) {
                echo json_encode(["status" => "success", "message" => "Piada atualizada com sucesso!", "data" => $result]);
            } else {
                throw new Exception("Não foi possível atualizar a piada ou ela não pertence a você.");
            }
            break;

        case 'delete_custom_joke':
            if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
                throw new Exception("Método HTTP inválido.");
            }
            $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
            $usuario_id = isset($_GET['usuario_id']) ? intval($_GET['usuario_id']) : 0;
            if ($id <= 0 || $usuario_id <= 0) {
                throw new Exception("Parâmetros inválidos.");
            }
            $result = $customJokeModel->delete($id, $usuario_id);
            if ($result) {
                echo json_encode(["status" => "success", "message" => "Piada excluída com sucesso!"]);
            } else {
                throw new Exception("Erro ao excluir piada ou você não tem permissão.");
            }
            break;

        // CRUD - Piadas Favoritas da API
        case 'list_favorite_jokes':
            $usuario_id = isset($_GET['usuario_id']) ? intval($_GET['usuario_id']) : 0;
            if ($usuario_id <= 0) {
                throw new Exception("ID de usuário inválido.");
            }
            $favorites = $favoriteJokeModel->readAll($usuario_id);
            echo json_encode(["status" => "success", "data" => $favorites]);
            break;

        case 'add_favorite_joke':
            if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
                throw new Exception("Método HTTP inválido.");
            }
            if (empty($inputData['usuario_id']) || empty($inputData['joke_id']) || empty($inputData['tipo'])) {
                throw new Exception("Campos obrigatórios ausentes.");
            }
            $setup = isset($inputData['setup']) ? $inputData['setup'] : null;
            $delivery = isset($inputData['delivery']) ? $inputData['delivery'] : null;
            $piada = isset($inputData['piada']) ? $inputData['piada'] : null;
            $categoria = isset($inputData['categoria']) ? $inputData['categoria'] : 'Any';
            $comentario = isset($inputData['comentario']) ? $inputData['comentario'] : '';

            $result = $favoriteJokeModel->add(
                $inputData['usuario_id'],
                $inputData['joke_id'],
                $inputData['tipo'],
                $setup,
                $delivery,
                $piada,
                $categoria,
                $comentario
            );
            echo json_encode(["status" => "success", "message" => "Piada adicionada aos favoritos!", "data" => $result]);
            break;

        case 'update_favorite_comment':
            if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
                throw new Exception("Método HTTP inválido.");
            }
            if (empty($inputData['id']) || empty($inputData['usuario_id'])) {
                throw new Exception("Campos obrigatórios ausentes.");
            }
            $comentario = isset($inputData['comentario']) ? $inputData['comentario'] : '';
            $result = $favoriteJokeModel->updateComment($inputData['id'], $inputData['usuario_id'], $comentario);
            echo json_encode(["status" => "success", "message" => "Nota atualizada!", "data" => $result]);
            break;

        case 'remove_favorite_joke':
            if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
                throw new Exception("Método HTTP inválido.");
            }
            $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
            $usuario_id = isset($_GET['usuario_id']) ? intval($_GET['usuario_id']) : 0;
            if ($id <= 0 || $usuario_id <= 0) {
                throw new Exception("Parâmetros inválidos.");
            }
            $result = $favoriteJokeModel->remove($id, $usuario_id);
            if ($result) {
                echo json_encode(["status" => "success", "message" => "Piada removida dos favoritos!"]);
            } else {
                throw new Exception("Erro ao remover piada dos favoritos.");
            }
            break;

        default:
            http_response_code(404);
            echo json_encode(["status" => "error", "message" => "Ação não encontrada."]);
            break;
    }
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
