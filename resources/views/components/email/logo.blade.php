@aware(['message' => null])
@props(['variant' => 'dark_bg', 'width' => null])
@php($w = $width ?? config('email_assets.logo.width'))
<img src="{{ \App\Support\EmailAssets::logo($variant, $message) }}" alt="Fincconect" width="{{ $w }}" style="display:block;width:{{ $w }}px;max-width:100%;height:auto;border:0;{{ $attributes->get('style') }}">
