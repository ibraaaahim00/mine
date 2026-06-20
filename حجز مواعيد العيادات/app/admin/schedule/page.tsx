"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getDoctors } from "@/services/doctor-service";
import { Doctor } from "@/types";
import { Calendar, Clock, Zap } from "lucide-react";

export default function DoctorSchedulePage() {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [selectedDoctor, setSelectedDoctor] = useState<string>("");
    const [dateFrom, setDateFrom] = useState<string>("");
    const [dateTo, setDateTo] = useState<string>("");
    const [duration, setDuration] = useState<string>("30");
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingDoctors, setIsLoadingDoctors] = useState(true);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    useEffect(() => {
        loadDoctors();
    }, []);

    const loadDoctors = async () => {
        try {
            const res = await getDoctors();
            if (res.success && res.data) {
                setDoctors(res.data.data || []);
            }
        } finally {
            setIsLoadingDoctors(false);
        }
    };

    const handleGenerate = async () => {
        if (!selectedDoctor || !dateFrom || !dateTo) {
            setMessage({ type: "error", text: "من فضلك اختار الدكتور والتواريخ" });
            return;
        }

        setIsLoading(true);
        setMessage(null);

        try {
            const token = localStorage.getItem("clinic_token");
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/doctors/${selectedDoctor}/availability/generate`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json",
                        "Authorization": `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        date_from: dateFrom,
                        date_to: dateTo,
                        slot_duration_minutes: parseInt(duration),
                    }),
                }
            );

            const data = await res.json();

            if (data.success) {
                setMessage({ type: "success", text: data.message });
            } else {
                setMessage({ type: "error", text: data.message || "حدث خطأ" });
            }
        } catch {
            setMessage({ type: "error", text: "حدث خطأ أثناء الاتصال بالسيرفر" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-foreground">توليد مواعيد الدكاترة</h1>
                <p className="text-muted-foreground">إنشاء مواعيد متاحة للدكاترة تلقائياً</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Zap className="h-5 w-5" />
                        توليد السلوتات تلقائياً
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">

                    <div className="space-y-2">
                        <Label>الدكتور</Label>
                        <Select onValueChange={setSelectedDoctor} disabled={isLoadingDoctors}>
                            <SelectTrigger>
                                <SelectValue placeholder={isLoadingDoctors ? "جاري التحميل..." : "اختار دكتور"} />
                            </SelectTrigger>
                            <SelectContent>
                                {doctors.map((doctor) => (
                                    <SelectItem key={doctor.id} value={doctor.id}>
                                        {doctor.user?.name || doctor.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                من تاريخ
                            </Label>
                            <Input
                                type="date"
                                value={dateFrom}
                                min={new Date().toISOString().split("T")[0]}
                                onChange={(e) => setDateFrom(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                إلى تاريخ
                            </Label>
                            <Input
                                type="date"
                                value={dateTo}
                                min={dateFrom || new Date().toISOString().split("T")[0]}
                                onChange={(e) => setDateTo(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            مدة كل موعد (بالدقائق)
                        </Label>
                        <Select value={duration} onValueChange={setDuration}>
                            <SelectTrigger className="w-48">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="15">15 دقيقة</SelectItem>
                                <SelectItem value="20">20 دقيقة</SelectItem>
                                <SelectItem value="30">30 دقيقة</SelectItem>
                                <SelectItem value="45">45 دقيقة</SelectItem>
                                <SelectItem value="60">ساعة</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {message && (
                        <div className={`p-4 rounded-lg text-sm ${
                            message.type === "success"
                                ? "bg-green-50 text-green-700 border border-green-200"
                                : "bg-red-50 text-red-700 border border-red-200"
                        }`}>
                            {message.text}
                        </div>
                    )}

                    <Button onClick={handleGenerate} disabled={isLoading} className="w-full">
                        <Zap className="h-4 w-4 ms-2" />
                        {isLoading ? "جاري التوليد..." : "توليد المواعيد"}
                    </Button>

                </CardContent>
            </Card>
        </div>
    );
}