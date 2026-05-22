<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="csrf-token" content="{{ csrf_token() }}" />

    {{-- ✅ Dynamic Favicon dari setting --}}
    @php
        $favicon = \App\Models\Setting::get('school_favicon', '');
        $logo = \App\Models\Setting::get('school_logo', '');
        $appTitle = \App\Models\Setting::get('app_title', 'SIA');
        $schoolName = \App\Models\Setting::get('school_name', 'SMKS Islam YPI 2');

        // Favicon priority: favicon setting → logo setting → default
        $faviconUrl = $favicon ? asset('storage/' . $favicon) : ($logo ? asset('storage/' . $logo) : null);
    @endphp

    @if ($faviconUrl)
        <link rel="icon" type="image/x-icon" href="{{ $faviconUrl }}">
        <link rel="shortcut icon" href="{{ $faviconUrl }}">
        <link rel="apple-touch-icon" href="{{ $faviconUrl }}">
    @else
        <link rel="icon" type="image/x-icon" href="/favicon.ico">
    @endif

    {{-- Anti-flicker dark mode --}}
    <script>
        (function() {
            var t = localStorage.getItem('theme') || 'light';
            if (t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                document.documentElement.classList.add('dark');
            }
        })();
    </script>

    {{-- ✅ CSS Variables dari database --}}
    @php
        $colors = [
            'primary' => \App\Models\Setting::get('color_primary', '#2563eb'),
            'sidebar' => \App\Models\Setting::get('color_sidebar', '#0f172a'),
            'topbar' => \App\Models\Setting::get('color_topbar', '#ffffff'),
            'content' => \App\Models\Setting::get('color_content', '#f8fafc'),
            'text' => \App\Models\Setting::get('color_text', '#0f172a'),
        ];
    @endphp
    <style>
        :root {
            --color-primary: {{ $colors['primary'] }};
            --color-sidebar: {{ $colors['sidebar'] }};
            --color-topbar: {{ $colors['topbar'] }};
            --color-content: {{ $colors['content'] }};
            --color-text: {{ $colors['text'] }};
        }
    </style>

    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    @inertiaHead
</head>

<body class="antialiased transition-colors duration-200">
    @inertia
</body>

</html>
