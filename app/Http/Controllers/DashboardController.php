<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function superadmin(): Response
    {
        return Inertia::render('Dashboard/Superadmin');
    }

    public function guru(): Response
    {
        return Inertia::render('Dashboard/Guru');
    }

    public function waliKelas(): Response
    {
        return Inertia::render('Dashboard/WaliKelas');
    }

    public function waka(): Response
    {
        return Inertia::render('Dashboard/Waka');
    }

    public function bendahara(): Response
    {
        return Inertia::render('Dashboard/Bendahara');
    }

    public function siswa(): Response
    {
        return Inertia::render('Dashboard/Siswa');
    }

    public function orangTua(): Response
    {
        return Inertia::render('Dashboard/OrangTua');
    }
}