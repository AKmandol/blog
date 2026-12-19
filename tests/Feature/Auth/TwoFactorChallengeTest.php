<?php

test('admin two-factor routes are retired', function (string $method, string $path) {
    $this->call($method, $path)->assertNotFound();
})->with([
    'challenge page' => ['GET', '/admin/two-factor-challenge'],
    'challenge submission' => ['POST', '/admin/two-factor-challenge'],
    'enrollment' => ['POST', '/admin/security/two-factor'],
    'enrollment confirmation' => ['POST', '/admin/security/two-factor/confirm'],
    'disable' => ['DELETE', '/admin/security/two-factor'],
]);
