<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AvailabilitySlot;
use App\Models\Doctor;
use Carbon\Carbon;
use Illuminate\Http\Request;

class AvailabilitySlotController extends Controller
{
    public function doctorAvailability(Request $request, Doctor $doctor)
    {
        $query = AvailabilitySlot::query()
            ->where('doctor_id', $doctor->id)
            ->where('is_booked', false)
            ->orderBy('date')
            ->orderBy('start_time');

        if ($request->filled('date')) {
            $query->whereDate('date', $request->date);
        } else {
            $query->whereDate('date', '>=', now()->toDateString());
        }

        $slots = $query->get()
            ->map(fn (AvailabilitySlot $slot) => $this->slotResponse($slot));

        return response()->json([
            'success' => true,
            'data'    => $slots,
        ]);
    }

    public function generate(Request $request, Doctor $doctor)
    {
        $data = $request->validate([
            'date_from'             => ['required', 'date', 'after_or_equal:today'],
            'date_to'               => ['required', 'date', 'after_or_equal:date_from'],
            'slot_duration_minutes' => ['nullable', 'integer', 'min:10', 'max:120'],
        ]);

        $slotDuration = $data['slot_duration_minutes'] ?? 30;
        $workingDays  = $doctor->available_days ?? [];
        $startWork    = $doctor->working_start ?? '09:00';
        $endWork      = $doctor->working_end   ?? '17:00';

        $dateFrom = Carbon::parse($data['date_from']);
        $dateTo   = Carbon::parse($data['date_to']);

        $created = 0;
        $skipped = 0;

        for ($date = $dateFrom->copy(); $date->lte($dateTo); $date->addDay()) {
            $dayName = strtolower($date->englishDayOfWeek);
            if (!empty($workingDays) && !in_array($dayName, array_map('strtolower', $workingDays))) {
                continue;
            }

            $slotStart = Carbon::parse($date->toDateString() . ' ' . $startWork);
            $slotEnd   = Carbon::parse($date->toDateString() . ' ' . $endWork);

            while ($slotStart->copy()->addMinutes($slotDuration)->lte($slotEnd)) {
                $nextSlot = $slotStart->copy()->addMinutes($slotDuration);

                $exists = AvailabilitySlot::where('doctor_id', $doctor->id)
                    ->whereDate('date', $date->toDateString())
                    ->where('start_time', $slotStart->format('H:i:s'))
                    ->exists();

                if ($exists) {
                    $skipped++;
                } else {
                    AvailabilitySlot::create([
                        'doctor_id'  => $doctor->id,
                        'date'       => $date->toDateString(),
                        'start_time' => $slotStart->format('H:i:s'),
                        'end_time'   => $nextSlot->format('H:i:s'),
                        'is_booked'  => false,
                    ]);
                    $created++;
                }

                $slotStart = $nextSlot;
            }
        }

        return response()->json([
            'success' => true,
            'message' => "تم إنشاء {$created} سلوت بنجاح" . ($skipped > 0 ? " (تم تخطي {$skipped} موجودة مسبقاً)" : ''),
            'data'    => ['created' => $created, 'skipped' => $skipped],
        ]);
    }

    public function destroy(AvailabilitySlot $slot)
    {
        if ($slot->is_booked) {
            return response()->json([
                'success' => false,
                'message' => 'لا يمكن حذف سلوت محجوز',
            ], 422);
        }

        $slot->delete();

        return response()->json([
            'success' => true,
            'message' => 'تم حذف السلوت بنجاح',
        ]);
    }

    private function slotResponse(AvailabilitySlot $slot): array
    {
        return [
            'id'        => (string) $slot->id,
            'doctorId'  => (string) $slot->doctor_id,
            'date'      => $slot->date?->format('Y-m-d'),
            'startTime' => $slot->start_time,
            'endTime'   => $slot->end_time,
            'isBooked'  => (bool) $slot->is_booked,
        ];
    }
}
