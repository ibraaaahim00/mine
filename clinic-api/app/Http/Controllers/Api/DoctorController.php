<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class DoctorController extends Controller
{
    public function index(Request $request)
    {
        $query = Doctor::query()
            ->with(['user', 'specialty']);

        if ($request->filled('specialtyId')) {
            $query->where('specialty_id', $request->specialtyId);
        }

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('bio', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($userQuery) use ($search) {
                        $userQuery->where('name', 'like', "%{$search}%");
                    });
            });
        }

        $pageSize = (int) $request->get('pageSize', 10);
        $doctors = $query->paginate($pageSize);

        return response()->json([
            'success' => true,
            'data' => [
                'data' => $doctors->getCollection()
                    ->map(fn (Doctor $doctor) => $this->doctorResponse($doctor))
                    ->values(),
                'total' => $doctors->total(),
                'page' => $doctors->currentPage(),
                'pageSize' => $doctors->perPage(),
                'totalPages' => $doctors->lastPage(),
            ],
        ]);
    }

    public function show(Doctor $doctor)
    {
        $doctor->load(['user', 'specialty']);

        return response()->json([
            'success' => true,
            'data' => $this->doctorResponse($doctor),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['nullable', 'string', 'min:8'],
            'phone' => ['required', 'string'],
            'specialtyId' => ['required', 'exists:specialties,id'],
            'bio' => ['nullable', 'string'],
            'experience' => ['nullable', 'integer', 'min:0'],
            'consultationFee' => ['nullable', 'numeric', 'min:0'],
            'availableDays' => ['nullable', 'array'],
            'workingHours.start' => ['nullable', 'date_format:H:i'],
            'workingHours.end' => ['nullable', 'date_format:H:i'],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password'] ?? 'doctor123'),
            'phone' => $data['phone'],
            'role' => 'doctor',
        ]);

        $doctor = Doctor::create([
            'user_id' => $user->id,
            'specialty_id' => $data['specialtyId'],
            'bio' => $data['bio'] ?? null,
            'experience' => $data['experience'] ?? 0,
            'consultation_fee' => $data['consultationFee'] ?? 0,
            'available_days' => $data['availableDays'] ?? [],
            'working_start' => $data['workingHours']['start'] ?? '09:00',
            'working_end' => $data['workingHours']['end'] ?? '17:00',
        ]);

        $doctor->load(['user', 'specialty']);

        return response()->json([
            'success' => true,
            'data' => $this->doctorResponse($doctor),
            'message' => 'تم إضافة الطبيب بنجاح',
        ], 201);
    }

    public function update(Request $request, Doctor $doctor)
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'min:2'],
            'email' => ['sometimes', 'email', 'unique:users,email,' . $doctor->user_id],
            'phone' => ['sometimes', 'string'],
            'specialtyId' => ['sometimes', 'exists:specialties,id'],
            'bio' => ['nullable', 'string'],
            'experience' => ['nullable', 'integer', 'min:0'],
            'consultationFee' => ['nullable', 'numeric', 'min:0'],
            'availableDays' => ['nullable', 'array'],
            'workingHours.start' => ['nullable', 'date_format:H:i'],
            'workingHours.end' => ['nullable', 'date_format:H:i'],
        ]);

        $doctor->user->update([
            'name' => $data['name'] ?? $doctor->user->name,
            'email' => $data['email'] ?? $doctor->user->email,
            'phone' => $data['phone'] ?? $doctor->user->phone,
        ]);

        $doctor->update([
            'specialty_id' => $data['specialtyId'] ?? $doctor->specialty_id,
            'bio' => $data['bio'] ?? $doctor->bio,
            'experience' => $data['experience'] ?? $doctor->experience,
            'consultation_fee' => $data['consultationFee'] ?? $doctor->consultation_fee,
            'available_days' => $data['availableDays'] ?? $doctor->available_days,
            'working_start' => $data['workingHours']['start'] ?? $doctor->working_start,
            'working_end' => $data['workingHours']['end'] ?? $doctor->working_end,
        ]);

        $doctor->load(['user', 'specialty']);

        return response()->json([
            'success' => true,
            'data' => $this->doctorResponse($doctor),
            'message' => 'تم تحديث بيانات الطبيب بنجاح',
        ]);
    }

    public function destroy(Doctor $doctor)
    {
        $doctor->user()->delete();

        return response()->json([
            'success' => true,
            'message' => 'تم حذف الطبيب بنجاح',
        ]);
    }

    private function doctorResponse(Doctor $doctor): array
    {
        return [
            'id' => (string) $doctor->id,
            'name' => $doctor->user?->name,
            'email' => $doctor->user?->email,
            'phone' => $doctor->user?->phone,
            'role' => 'doctor',
            'specialtyId' => (string) $doctor->specialty_id,
            'specialty' => $doctor->specialty ? [
                'id' => (string) $doctor->specialty->id,
                'name' => $doctor->specialty->name,
                'description' => $doctor->specialty->description,
                'icon' => $doctor->specialty->icon,
            ] : null,
            'bio' => $doctor->bio,
            'experience' => $doctor->experience,
            'consultationFee' => (float) $doctor->consultation_fee,
            'rating' => (float) $doctor->rating,
            'totalReviews' => $doctor->total_reviews,
            'availableDays' => $doctor->available_days ?? [],
            'workingHours' => [
                'start' => $doctor->working_start,
                'end' => $doctor->working_end,
            ],
            'createdAt' => $doctor->created_at?->toISOString(),
        ];
    }
}
