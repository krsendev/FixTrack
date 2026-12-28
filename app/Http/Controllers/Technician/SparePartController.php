<?php

namespace App\Http\Controllers\Technician;

use App\Http\Controllers\Controller;
use App\Models\SparePart;
use Inertia\Inertia;
use Inertia\Response;

class SparePartController extends Controller
{
    public function index(): Response
    {
        $spareParts = SparePart::orderBy('name')
            ->get(['id', 'sku', 'name', 'stock', 'unit_price', 'min_stock_alert']);

        return Inertia::render('technician/spare-parts/index', [
            'spareParts' => $spareParts,
        ]);
    }
}
