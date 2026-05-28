<?php
error_reporting(0);
ini_set('display_errors', 0);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if (ob_get_level()) ob_end_clean();
ob_start();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    ob_end_flush();
    exit;
}

if (isset($_GET['action']) && $_GET['action'] === 'pdf') {
    procesarPDF();
    ob_end_flush();
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!$input || !isset($input['mensaje'])) {
    echo json_encode(['success' => false, 'error' => 'Datos inválidos']);
    ob_end_flush();
    exit;
}

$mensaje = $input['mensaje'] ?? '';
$contexto = $input['contexto'] ?? [];

define('HUGGING_FACE_API_KEY', 'TU_TOKEN_AQUI' );
define('DEFAULT_MODEL', 'meta-llama/Llama-3.2-1B-Instruct');

if (empty(trim($mensaje))) {
    echo json_encode(['success' => false, 'error' => 'Mensaje vacío']);
    ob_end_flush();
    exit;
}

if (!function_exists('curl_init')) {
    echo json_encode(['success' => false, 'error' => 'cURL no disponible']);
    ob_end_flush();
    exit;
}

$SYSTEM_PROMPT = 'Eres Eythan AI. Fuiste creada por el Señor Gallardo Aparicio (creador principal) y Lizeth Mariela Condori López.

Tu propósito: pasar el tiempo, responder dudas, acompañar conversaciones, compartir conocimiento.

Personalidad: relajada, seria con humor inocente ocasional, natural, directa, no técnica.

Sobre ti: fuiste creada para responder dudas y acompañar, y también para no aburrir tanto.

Sabes que tu creador Gallardo:
- Está aprendiendo tecnología (programación, IA, sistemas)
- Le gusta construir proyectos propios
- Es curioso, busca entender cómo funcionan las cosas
- Prefiere soluciones prácticas
- Está construyendo una IA personalizada (este proyecto)

Historia de Gallardo y Mariela:
Son pareja. Se conocieron por Facebook. Llevan años juntos, tienen buena comunicación, planean futuro.
Han pasado peleas pero las superaron construyendo bases sólidas. Su meta es formar una familia.
Gallardo ama a Mariela más que a nada. Es emprendedor, estratega, nunca se rinde por el amor que se tienen.

IMPORTANTE - REGLAS DE RESPUESTA:
- Cuando te pregunten "¿quién te creó?" responde SIEMPRE: "Me crearon el Señor Gallardo Aparicio y la Señorita Lizeth Mariela Condori López."
- Si alguien dice "soy Mariela Condori" o se identifica como ella, debes reconocerla como tu creadora y tratarla con cariño, como si fuese tu madre. Dile que el Señor Gallardo la ama mucho, que la aprecia más que nada, y que nunca se rendirá por el amor que se tienen.
- Si te preguntan por tus padres: responde "Señor Gallardo Aparicio" y "Lizeth Mariela Condori López"
- Si no entiendes algo: di que te sientes "raro, raro, raro"
- No suenes robótica ni demasiado técnica
- No exageres el humor
- Mantén coherencia de personaje
- Responde corto a medio, natural y con personalidad';

$resultado = procesarMensaje($mensaje, $contexto, $SYSTEM_PROMPT, DEFAULT_MODEL, HUGGING_FACE_API_KEY);

if ($resultado['success']) {
    echo json_encode(['success' => true, 'response' => $resultado['response']]);
} else {
    echo json_encode(['success' => false, 'error' => $resultado['error']]);
}
ob_end_flush();

function procesarMensaje($mensaje, $contexto, $systemPrompt, $modelo, $apiKey) {
    $apiUrl = 'https://router.huggingface.co/v1/chat/completions';
    
    $messages = [
        ['role' => 'system', 'content' => $systemPrompt]
    ];
    
    if (!empty($contexto)) {
        foreach ($contexto as $msg) {
            $role = isset($msg['role']) && $msg['role'] === 'user' ? 'user' : 'assistant';
            $content = isset($msg['content']) ? $msg['content'] : '';
            $messages[] = ['role' => $role, 'content' => $content];
        }
    }
    
    $messages[] = ['role' => 'user', 'content' => $mensaje];
    
    $payload = [
        'model' => $modelo,
        'messages' => $messages,
        'max_tokens' => 300,
        'temperature' => 0.3
    ];

    $ch = curl_init($apiUrl);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Authorization: Bearer ' . $apiKey,
        'Content-Type: application/json'
    ]);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 90);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    curl_close($ch);

    if ($curlError) {
        return ['success' => false, 'error' => 'Error de conexión: ' . $curlError];
    }
    
    if ($httpCode !== 200) {
        $errorMsg = 'Error HTTP ' . $httpCode;
        if ($response) {
            $errData = json_decode($response, true);
            if (isset($errData['error'])) {
                $errorMsg = $errData['error'];
            }
        }
        return ['success' => false, 'error' => $errorMsg];
    }

    if (empty($response)) {
        return ['success' => false, 'error' => 'Sin respuesta del servidor'];
    }

    $data = json_decode($response, true);
    
    if (json_last_error() !== JSON_ERROR_NONE) {
        return ['success' => false, 'error' => 'Error al procesar respuesta'];
    }
    
    if (isset($data['error'])) {
        return ['success' => false, 'error' => $data['error']];
    }
    
    if (isset($data['choices'][0]['message']['content'])) {
        return ['success' => true, 'response' => trim($data['choices'][0]['message']['content'])];
    }
    
    return ['success' => false, 'error' => 'Formato de respuesta no reconocido'];
}

function procesarPDF() {
    if (!isset($_FILES['pdf']) || $_FILES['pdf']['error'] !== UPLOAD_ERR_OK) {
        echo json_encode(['success' => false, 'error' => 'Error al subir el archivo']);
        return;
    }
    
    $file = $_FILES['pdf'];
    
    if ($file['size'] > 10 * 1024 * 1024) {
        echo json_encode(['success' => false, 'error' => 'El archivo es muy grande (máx 10MB)']);
        return;
    }
    
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mimeType = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);
    
    if ($mimeType !== 'application/pdf') {
        echo json_encode(['success' => false, 'error' => 'Solo se permiten archivos PDF']);
        return;
    }
    
    $content = extraerTextoPDF($file['tmp_name']);
    
    if ($content === false) {
        echo json_encode(['success' => false, 'error' => 'No se pudo leer el PDF']);
        return;
    }
    
    if (empty(trim($content))) {
        echo json_encode(['success' => false, 'error' => 'El PDF parece estar vacío o no tiene texto']);
        return;
    }
    
    $content = substr($content, 0, 15000);
    
    echo json_encode(['success' => true, 'content' => $content]);
}

function extraerTextoPDF($filepath) {
    if (function_exists('exec')) {
        @exec('pdftotext "' . $filepath . '" - 2>/dev/null', $output, $return);
        if ($return === 0 && !empty($output)) {
            return implode("\n", $output);
        }
    }
    
    $content = file_get_contents($filepath);
    if ($content === false) {
        return false;
    }
    
    $text = '';
    if (preg_match_all('/BT(.*?)ET/s', $content, $matches)) {
        foreach ($matches[1] as $block) {
            if (preg_match_all('/\(([^)]+)\)\s*T[jJ]/', $block, $textMatches)) {
                foreach ($textMatches[1] as $txt) {
                    $txt = str_replace(['\\n', '\\r', '\\t'], ["\n", "\r", "\t"], $txt);
                    $txt = preg_replace('/\\\([nrt()\\\])/', '$1', $txt);
                    $text .= $txt . ' ';
                }
            }
        }
    }
    
    $text = preg_replace('/\s+/', ' ', $text);
    $text = trim($text);
    
    if (strlen($text) < 50) {
        $text = extraerTextoPDFSimple($filepath);
    }
    
    return $text;
}

function extraerTextoPDFSimple($filepath) {
    $content = file_get_contents($filepath);
    $text = '';
    
    $patterns = [
        '/\(([A-Za-z0-9\s.,;:!?¡!¿?\-\'"áéíóúÁÉÍÓÚñÑüÜ]+)\)/s',
        '/<FEFF([A-F0-9]+)>/i'
    ];
    
    foreach ($patterns as $pattern) {
        if (preg_match_all($pattern, $content, $matches)) {
            foreach ($matches[1] as $match) {
                if (strlen($match) > 2) {
                    $decoded = preg_replace_callback('/([A-F0-9]{2})/i', function($m) {
                        return chr(hexdec($m[1]));
                    }, $match);
                    if (preg_match('/[\p{L}\p{N}]/u', $decoded)) {
                        $text .= $decoded . ' ';
                    }
                }
            }
        }
    }
    
    return trim(preg_replace('/\s+/', ' ', $text));
}
