<?php
declare(strict_types=1);

http_response_code(410);
header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: no-store');
echo 'Paid token download is retired. Use the free ZIP at /audiobook/download/Psychical-Excursion-Audiobook-v1.zip';