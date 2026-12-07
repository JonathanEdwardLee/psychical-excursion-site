<?php
declare(strict_types=1);

http_response_code(410);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
echo '<!doctype html><html lang="en"><head><meta charset="UTF-8" /><title>Download retired</title></head><body>';
echo '<h1>Paid download retired</h1>';
echo '<p><a href="/audiobook/">Get the free audiobook</a></p>';
echo '</body></html>';