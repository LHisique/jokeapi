<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit();

require_once __DIR__ . '/config/Database.php';
require_once __DIR__ . '/models/User.php';
require_once __DIR__ . '/models/CustomJoke.php';
require_once __DIR__ . '/models/FavoriteJoke.php';

$db = (new Database())->getConnection();
$userModel = new User($db);
$customJokeModel = new CustomJoke($db);
$favoriteJokeModel = new FavoriteJoke($db);

$action = $_GET['action'] ?? '';
$in = json_decode(file_get_contents("php://input"), true) ?? [];
$uid = intval($_GET['usuario_id'] ?? $in['usuario_id'] ?? 0);

try {
    switch ($action) {
        case 'status':
            echo json_encode(["status" => "ok", "message" => "API funcionando!"]);
            break;
        case 'register':
            if (empty($in['nome']) || empty($in['email']) || empty($in['senha'])) throw new Exception("Dados ausentes.");
            echo json_encode(["status" => "success", "data" => $userModel->register($in['nome'], $in['email'], $in['senha'])]);
            break;
        case 'login':
            if (empty($in['email']) || empty($in['senha'])) throw new Exception("E-mail e senha são obrigatórios.");
            if ($res = $userModel->login($in['email'], $in['senha'])) echo json_encode(["status" => "success", "data" => $res]);
            else { http_response_code(401); echo json_encode(["status" => "error", "message" => "Credenciais incorretas."]); }
            break;
        case 'list_custom_jokes':
            echo json_encode(["status" => "success", "data" => $customJokeModel->readAll($uid)]);
            break;
        case 'create_custom_joke':
            if (empty($uid) || empty($in['titulo']) || empty($in['texto'])) throw new Exception("Campos obrigatórios ausentes.");
            echo json_encode(["status" => "success", "data" => $customJokeModel->create($uid, $in['titulo'], $in['texto'], $in['categoria'] ?? 'Geral')]);
            break;
        case 'update_custom_joke':
            if (empty($in['id']) || empty($uid) || empty($in['titulo']) || empty($in['texto'])) throw new Exception("Campos obrigatórios ausentes.");
            if ($res = $customJokeModel->update($in['id'], $uid, $in['titulo'], $in['texto'], $in['categoria'] ?? 'Geral')) echo json_encode(["status" => "success", "data" => $res]);
            else throw new Exception("Erro ao atualizar.");
            break;
        case 'delete_custom_joke':
            if ($customJokeModel->delete(intval($_GET['id'] ?? 0), $uid)) echo json_encode(["status" => "success", "message" => "Excluída!"]);
            else throw new Exception("Erro ao excluir.");
            break;
        case 'list_favorite_jokes':
            echo json_encode(["status" => "success", "data" => $favoriteJokeModel->readAll($uid)]);
            break;
        case 'add_favorite_joke':
            if (empty($uid) || empty($in['joke_id']) || empty($in['tipo'])) throw new Exception("Dados obrigatórios ausentes.");
            echo json_encode(["status" => "success", "data" => $favoriteJokeModel->add($uid, $in['joke_id'], $in['tipo'], $in['setup'] ?? null, $in['delivery'] ?? null, $in['piada'] ?? null, $in['categoria'] ?? 'Any', $in['comentario'] ?? '')]);
            break;
        case 'update_favorite_comment':
            if (empty($in['id']) || empty($uid)) throw new Exception("Dados obrigatórios ausentes.");
            echo json_encode(["status" => "success", "data" => $favoriteJokeModel->updateComment($in['id'], $uid, $in['comentario'] ?? '')]);
            break;
        case 'remove_favorite_joke':
            if ($favoriteJokeModel->remove(intval($_GET['id'] ?? 0), $uid)) echo json_encode(["status" => "success", "message" => "Removida!"]);
            else throw new Exception("Erro ao remover.");
            break;
        default:
            http_response_code(404); echo json_encode(["status" => "error", "message" => "Ação inválida."]);
    }
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
