<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\AvailabilitySlot;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AppointmentController extends Controller
{
    public function index(Request $request)
    {
        $user  = $request->user();
        $query = Appointment::query()
            ->with(['patient.user', 'doctor.user', 'availabilitySlot'])
            ->orderBy('date', 'desc')
            ->orderBy('time', 'desc');

        if ($user->role === 'patient') {
            $query->where('patient_id', $user->patient->id);
        } elseif ($user->role === 'doctor') {
            $query->where('doctor_id', $user->doctor->id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('date')) {
            $query->whereDate('date', $request->date);
        }

        $pageSize     = (int) $request->get('pageSize', 10);
        $appointments = $query->paginate($pageSize);

        return response()->json([
            'success' => true,
            'data'    => [
                'data'       => $appointments->getCollection()
                    ->map(fn (Appointment $a) => $this->appointmentResponse($a))
                    ->values(),
                'total'      => $appointments->total(),
                'page'       => $appointments->currentPage(),
                'pageSize'   => $appointments->perPage(),
                'totalPages' => $appointments->lastPage(),
            ],
        ]);
    }

    public function show(Request $request, Appointment $appointment)
    {
        $this->authorizeAccess($request->user(), $appointment);

        $appointment->load(['patient.user', 'doctor.user', 'availabilitySlot']);

        return response()->json([
            'success' => true,
            'data'    => $this->appointmentResponse($appointment),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'slotId' => ['required', 'exists:availability_slots,id'],
            'reason' => ['required', 'string', 'min:3'],
            'notes'  => ['nullable', 'string'],
        ]);

        $user = $request->user();

        if ($user->role !== 'patient') {
            return response()->json([
                'success' => false,
                'message' => 'الحجز متاح للمرضى فقط',
            ], 403);
        }

        $slot = AvailabilitySlot::findOrFail($data['slotId']);

        if ($slot->is_booked) {
            return response()->json([
                'success' => false,
                'message' => 'هذا الموعد محجوز مسبقاً',
            ], 422);
        }

        $appointment = DB::transaction(function () use ($slot, $user, $data) {
            $slot->update(['is_booked' => true]);

            return Appointment::create([
                'patient_id'           => $user->patient->id,
                'doctor_id'            => $slot->doctor_id,
                'availability_slot_id' => $slot->id,
                'date'                 => $slot->date,
                'time'                 => $slot->start_time,
                'status'               => 'pending',
                'reason'               => $data['reason'],
                'notes'                => $data['notes'] ?? null,
            ]);
        });

        $appointment->load(['patient.user', 'doctor.user', 'availabilitySlot']);

        return response()->json([
            'success' => true,
            'data'    => $this->appointmentResponse($appointment),
            'message' => 'تم حجز الموعد بنجاح',
        ], 201);
    }

    public function updateStatus(Request $request, Appointment $appointment)
    {
        $user = $request->user();
        $this->authorizeAccess($user, $appointment);

        $allowedStatuses = match ($user->role) {
            'admin'   => ['pending', 'confirmed', 'cancelled', 'completed'],
            'doctor'  => ['confirmed', 'cancelled', 'completed'],
            'patient' => ['cancelled'],
            default   => [],
        };

        $data = $request->validate([
            'status' => ['required', 'string', 'in:' . implode(',', $allowedStatuses)],
        ]);

        $oldStatus = $appointment->status;
        $newStatus = $data['status'];

        if ($newStatus === 'cancelled' && $oldStatus !== 'cancelled') {
            DB::transaction(function () use ($appointment, $newStatus) {
                $appointment->update(['status' => $newStatus]);
                $appointment->availabilitySlot()->update(['is_booked' => false]);
            });
        } else {
            $appointment->update(['status' => $newStatus]);
        }

        $appointment->load(['patient.user', 'doctor.user', 'availabilitySlot']);

        return response()->json([
            'success' => true,
            'data'    => $this->appointmentResponse($appointment),
            'message' => 'تم تحديث حالة الموعد بنجاح',
        ]);
    }

    public function destroy(Request $request, Appointment $appointment)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'غير مصرح',
            ], 403);
        }

        DB::transaction(function () use ($appointment) {
            $appointment->availabilitySlot()->update(['is_booked' => false]);
            $appointment->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'تم حذف الموعد بنجاح',
        ]);
    }

    private function authorizeAccess($user, Appointment $appointment): void
    {
        if ($user->role === 'admin') return;

        if ($user->role === 'patient' && $appointment->patient_id !== $user->patient?->id) {
            abort(403, 'غير مصرح بالوصول لهذا الموعد');
        }

        if ($user->role === 'doctor' && $appointment->doctor_id !== $user->doctor?->id) {
            abort(403, 'غير مصرح بالوصول لهذا الموعد');
        }
    }

    private function appointmentResponse(Appointment $appointment): array
    {
        return [
            'id'        => (string) $appointment->id,
            'patientId' => (string) $appointment->patient_id,
            'patient'   => $appointment->patient ? [
                'id'    => (string) $appointment->patient->id,
                'name'  => $appointment->patient->user?->name,
                'email' => $appointment->patient->user?->email,
                'phone' => $appointment->patient->user?->phone,
            ] : null,
            'doctorId'  => (string) $appointment->doctor_id,
            'doctor'    => $appointment->doctor ? [
                'id'    => (string) $appointment->doctor->id,
                'name'  => $appointment->doctor->user?->name,
                'email' => $appointment->doctor->user?->email,
            ] : null,
            'slot'      => $appointment->availabilitySlot ? [
                'id'        => (string) $appointment->availabilitySlot->id,
                'date'      => $appointment->availabilitySlot->date?->format('Y-m-d'),
                'startTime' => $appointment->availabilitySlot->start_time,
                'endTime'   => $appointment->availabilitySlot->end_time,
            ] : null,
            'date'      => $appointment->date?->format('Y-m-d'),
            'time'      => $appointment->time,
            'status'    => $appointment->status,
            'reason'    => $appointment->reason,
            'notes'     => $appointment->notes,
            'createdAt' => $appointment->created_at?->toISOString(),
        ];
    }
}
