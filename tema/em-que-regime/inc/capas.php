<?php
/** As capas desenhadas de cada assunto (SVG, sem imagem externa). */

if (!defined('ABSPATH')) {
    exit;
}

function eqrt_capa_svg(string $assunto, string $cor, int $semente = 1): string {
    $s = ($semente * 9301 + 49297) % 2147483647 ?: 1;
    $r = function () use (&$s) { $s = ($s * 16807) % 2147483647; return $s / 2147483647; };
    $g = '';
    switch ($assunto) {
        case 'reforma':
            for ($i = 0; $i < 4; $i++) {
                $h = 40 + $i * 30 + $r() * 20;
                $g .= sprintf('<rect x="%d" y="%.1f" width="54" height="%.1f" rx="6" fill="#fff" opacity="%.2f"/>', 60 + $i * 80, 200 - $h, $h, .25 + $i * .18);
            }
            $g .= '<path d="M40 160 C140 120 220 140 380 60" stroke="#ff8db5" stroke-width="6" fill="none"/><circle cx="380" cy="60" r="10" fill="#ff8db5"/>';
            break;
        case 'abertura':
            $g .= '<rect x="150" y="40" width="110" height="160" rx="8" fill="#fff" opacity=".2"/><path d="M150 40 L230 58 L230 218 L150 200Z" fill="#fff" opacity=".85"/><circle cx="215" cy="135" r="6" fill="' . esc_attr($cor) . '"/><rect x="40" y="200" width="320" height="6" rx="3" fill="#fff" opacity=".4"/>';
            break;
        case 'fator-r-e-folha':
            $g .= '<circle cx="200" cy="120" r="80" fill="#fff" opacity=".2"/><path d="M200 120 L200 40 A80 80 0 0 1 277 99 Z" fill="#fff"/><text x="300" y="200" fill="#fff" font-size="40" font-weight="800" font-family="Red Hat Display,sans-serif">28%</text>';
            break;
        case 'escritorio':
            for ($i = 0; $i < 3; $i++) {
                $g .= sprintf('<rect x="%d" y="%d" width="150" height="120" rx="10" fill="#fff" opacity="%.1f"/>', 90 + $i * 70, 50 + $i * 18, .3 + $i * .3);
            }
            $g .= '<rect x="250" y="120" width="80" height="10" rx="5" fill="' . esc_attr($cor) . '"/><rect x="250" y="140" width="60" height="10" rx="5" fill="' . esc_attr($cor) . '" opacity=".6"/>';
            break;
        default:
            for ($i = 0; $i < 5; $i++) {
                $g .= sprintf('<rect x="%d" y="70" width="52" height="%d" rx="6" fill="#fff" opacity="%.2f"/>', 50 + $i * 64, 60 + $i * 18, .2 + $i * .15);
            }
    }
    return '<svg viewBox="0 0 420 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="420" height="240" fill="' . esc_attr($cor) . '"/>' . $g . '</svg>';
}
