<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreSparePartRequest;
use App\Http\Requests\Admin\UpdateSparePartRequest;
use App\Models\SparePart;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SparePartController extends Controller
{
    public function index(): Response
    {
        $spareParts = SparePart::withCount('serviceOrderParts')
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/spare-parts/index', [
            'spareParts' => $spareParts,
        ]);
    }

    public function store(StoreSparePartRequest $request): RedirectResponse
    {
        SparePart::create($request->validated());

        return back()->with('success', 'Sparepart berhasil ditambahkan.');
    }

    public function update(UpdateSparePartRequest $request, SparePart $sparePart): RedirectResponse
    {
        $sparePart->update($request->validated());

        return back()->with('success', 'Data sparepart berhasil diperbarui.');
    }

    public function restock(Request $request, SparePart $sparePart): RedirectResponse
    {
        $validated = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:10000'],
        ]);

        $qty = (int) $validated['quantity'];
        $sparePart->increment('stock', $qty);

        return back()->with('success', "Stok {$sparePart->name} berhasil ditambah +{$qty}.");
    }

    public function destroy(SparePart $sparePart): RedirectResponse
    {
        if ($sparePart->serviceOrderParts()->exists()) {
            return back()->with('error', 'Sparepart tidak dapat dihapus karena sudah tercatat pada riwayat servis.');
        }

        $sparePart->delete();

        return back()->with('success', 'Sparepart berhasil dihapus.');
    }
}
