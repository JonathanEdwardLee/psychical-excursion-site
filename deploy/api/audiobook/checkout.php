<?php
declare(strict_types=1);

http_response_code(410);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
echo '<!doctype html><html lang="en"><head><meta charset="UTF-8" /><title>Audiobook now free</title></head><body>';
echo '<h1>Audiobook is now free</h1>';
echo '<p>The Psychical Excursion audiobook is no longer sold at this checkout link.</p>';
echo '<p><a href="/audiobook/">Download the free audiobook</a></p>';
echo '</body></html>';