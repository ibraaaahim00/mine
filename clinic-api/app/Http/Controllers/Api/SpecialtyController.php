<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Specialty;
use Illuminate\Http\Request;

class SpecialtyController extends Controller
{
    public function index()
    {
        $specialties = Specialty::query()
            ->orderBy('name')
            ->get()
            ->map(fn (Specialty $specialty) => $this->specialtyResponse($specialty));

        return response()->json([
            'success' => true,
            'data' => $specialties,
        ]);
    }

    public function show(Specialty $specialty)
    {
        return response()->json([
            'success' => true,
            'data' => $this->specialtyResponse($specialty),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2'],
            'description' => ['nullable', 'string'],
            'icon' => ['nullable', 'string'],
        ]);

        $specialty = Specialty::create($data);

        return response()->json([
            'success' => true,
            'data' => $this->specialtyResponse($specialty),
            'message' => 'تم إضافة التخصص بنجاح',
        ], 201);
    }

    public function update(Request $request, Specialty $specialty)
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'min:2'],
            'description' => ['nullable', 'string'],
            'icon' => ['nullable', 'string'],
        ]);

        $specialty->update($data);

        return response()->json([
            'success' => true,
            'data' => $this->specialtyResponse($specialty),
            'message' => 'تم تحديث التخصص بنجاح',
        ]);
    }

    public function destroy(Specialty $specialty)
    {
        $specialty->delete();

        return response()->json([
            'success' => true,
            'message' => 'تم حذف التخصص بنجاح',
        ]);
    }

    private function specialtyResponse(Specialty $specialty): array
    {
        return [
            'id' => (string) $specialty->id,
            'name' => $specialty->name,
            'description' => $specialty->description,
            'icon' => $specialty->icon,
        ];
    }
}
