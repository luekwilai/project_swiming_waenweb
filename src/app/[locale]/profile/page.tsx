"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  User,
  Plus,
  Edit3,
  Trash2,
  Heart,
  Phone,
  Calendar,
  ChevronRight,
  AlertTriangle,
  BookOpen,
  Shield,
  Loader2,
} from "lucide-react";

interface ChildProfile {
  id: string;
  name: string;
  nickname: string | null;
  dateOfBirth: string;
  gender: string | null;
  swimmingLevel: string;
  medicalInfo: {
    conditions: string[];
    allergies: string[];
    medications: string[];
    specialNotes: string | null;
  } | null;
  emergencyContacts: {
    name: string;
    phone: string;
    relationship: string;
  }[];
  consentForms: { id: string }[];
}

export default function ProfilePage() {
  const t = useTranslations();
  const tp = useTranslations("profile");
  const isTh = t("common.language") === "ภาษา";
  const { data: authSession } = useSession();
  const user = authSession?.user as { id?: string; name?: string; email?: string; role?: string } | undefined;
  const userId = user?.id;

  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddChild, setShowAddChild] = useState(false);
  const [expandedChild, setExpandedChild] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    async function fetchChildren() {
      try {
        const res = await fetch(`/api/students?userId=${userId}`);
        const data = await res.json();
        if (data.students) setChildren(data.students);
      } catch (err) {
        console.error("Error fetching students:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchChildren();
  }, [userId]);

  const calculateAge = (dob: string) => {
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-primary-dark py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h1 className="font-serif text-3xl font-bold text-cream">{tp("myProfile")}</h1>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {/* Parent Profile Card */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary text-2xl font-bold">
                {(user?.name || "?")[0]}
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-neutral-800">
                  {user?.name || ""}
                </h2>
                <p className="text-sm text-neutral-500">{user?.email || ""}</p>
                <div className="mt-2">
                  <Badge variant="default">{user?.role === "ADMIN" ? "Admin" : user?.role === "INSTRUCTOR" ? (isTh ? "ครูผู้สอน" : "Instructor") : (isTh ? "ผู้ปกครอง" : "Parent")}</Badge>
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Edit3 className="h-4 w-4" />
                {t("common.edit")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Children Section */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-neutral-800">
            {tp("children")}
            <span className="ml-2 text-sm font-normal text-neutral-400">
              ({children.length})
            </span>
          </h2>
          <Button
            variant="accent"
            size="sm"
            onClick={() => setShowAddChild(!showAddChild)}
          >
            <Plus className="h-4 w-4" />
            {tp("addChild")}
          </Button>
        </div>

        {/* Add Child Form */}
        {showAddChild && (
          <Card className="mb-6 border-accent border-2">
            <CardContent className="p-6">
              <h3 className="mb-4 text-lg font-bold text-neutral-800">
                {tp("addChild")}
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    {tp("childName")} *
                  </label>
                  <Input placeholder={isTh ? "ชื่อ นามสกุล" : "Full name"} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    {tp("nickname")}
                  </label>
                  <Input placeholder={isTh ? "ชื่อเล่น" : "Nickname"} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    {tp("dateOfBirth")} *
                  </label>
                  <Input type="date" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    {tp("gender")}
                  </label>
                  <select className="flex h-11 w-full rounded-lg border border-neutral-300 bg-white px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                    <option value="MALE">{tp("male")}</option>
                    <option value="FEMALE">{tp("female")}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    {tp("swimmingLevel")}
                  </label>
                  <select className="flex h-11 w-full rounded-lg border border-neutral-300 bg-white px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                    <option value="BEGINNER">{t("levels.BEGINNER")}</option>
                    <option value="INTERMEDIATE">{t("levels.INTERMEDIATE")}</option>
                    <option value="ADVANCED">{t("levels.ADVANCED")}</option>
                    <option value="COMPETITIVE">{t("levels.COMPETITIVE")}</option>
                  </select>
                </div>
              </div>

              {/* Medical Info */}
              <h4 className="mb-3 mt-6 text-base font-semibold text-neutral-700 flex items-center gap-2">
                <Heart className="h-4 w-4 text-danger" />
                {tp("medicalInfo")}
              </h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    {tp("conditions")}
                  </label>
                  <Input placeholder={isTh ? "เช่น หอบหืด, หัวใจ" : "e.g., asthma, heart condition"} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    {tp("allergies")}
                  </label>
                  <Input placeholder={isTh ? "เช่น ถั่ว, แมลง" : "e.g., nuts, insects"} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    {tp("medications")}
                  </label>
                  <Input placeholder={isTh ? "ยาที่ใช้ประจำ" : "Regular medications"} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    {tp("specialNotes")}
                  </label>
                  <Input placeholder={isTh ? "หมายเหตุ" : "Notes"} />
                </div>
              </div>

              {/* Emergency Contact */}
              <h4 className="mb-3 mt-6 text-base font-semibold text-neutral-700 flex items-center gap-2">
                <Phone className="h-4 w-4 text-accent" />
                {tp("emergencyContact")} *
              </h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    {tp("contactName")}
                  </label>
                  <Input placeholder={isTh ? "ชื่อผู้ติดต่อ" : "Contact name"} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    {tp("contactPhone")}
                  </label>
                  <Input placeholder="08X-XXX-XXXX" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    {tp("relationship")}
                  </label>
                  <Input placeholder={isTh ? "เช่น มารดา, บิดา" : "e.g., mother, father"} />
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <Button variant="default">{t("common.save")}</Button>
                <Button variant="ghost" onClick={() => setShowAddChild(false)}>
                  {t("common.cancel")}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Children List */}
        <div className="space-y-4">
          {children.map((child) => (
            <Card key={child.id} className="overflow-hidden">
              <CardContent className="p-0">
                {/* Child Header */}
                <button
                  onClick={() =>
                    setExpandedChild(expandedChild === child.id ? null : child.id)
                  }
                  className="flex w-full items-center justify-between p-5 text-left cursor-pointer hover:bg-cream transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary text-lg font-bold">
                      {(child.nickname || child.name)[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-neutral-800">
                          {child.name}
                        </h3>
                        {child.medicalInfo?.conditions?.length ? (
                          <AlertTriangle className="h-4 w-4 text-accent" />
                        ) : null}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-neutral-500">
                        <span>
                          {isTh ? "อายุ" : "Age"} {calculateAge(child.dateOfBirth)}{" "}
                          {isTh ? "ปี" : "yrs"}
                        </span>
                        <Badge variant="level" className="text-[10px]">
                          {t(`levels.${child.swimmingLevel}`)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className={`h-5 w-5 text-neutral-400 transition-transform ${
                      expandedChild === child.id ? "rotate-90" : ""
                    }`}
                  />
                </button>

                {/* Expanded Details */}
                {expandedChild === child.id && (
                  <div className="border-t border-neutral-200 bg-cream p-5">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      {/* Medical */}
                      <div>
                        <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-neutral-700">
                          <Heart className="h-4 w-4 text-danger" />
                          {tp("medicalInfo")}
                        </h4>
                        <div className="space-y-1.5 text-sm text-neutral-600">
                          {child.medicalInfo?.conditions?.length ? (
                            <p>
                              <span className="font-medium">{tp("conditions")}:</span>{" "}
                              {child.medicalInfo.conditions.join(", ")}
                            </p>
                          ) : null}
                          {child.medicalInfo?.allergies?.length ? (
                            <p>
                              <span className="font-medium">{tp("allergies")}:</span>{" "}
                              {child.medicalInfo.allergies.join(", ")}
                            </p>
                          ) : null}
                          {child.medicalInfo?.medications?.length ? (
                            <p>
                              <span className="font-medium">{tp("medications")}:</span>{" "}
                              {child.medicalInfo.medications.join(", ")}
                            </p>
                          ) : null}
                          {child.medicalInfo?.specialNotes && (
                            <p className="text-xs text-accent font-medium">
                              {child.medicalInfo.specialNotes}
                            </p>
                          )}
                          {!child.medicalInfo?.conditions?.length &&
                            !child.medicalInfo?.allergies?.length &&
                            !child.medicalInfo?.medications?.length && (
                              <p className="text-neutral-400 italic">
                                {isTh ? "ไม่มีข้อมูลสุขภาพเพิ่มเติม" : "No medical information"}
                              </p>
                            )}
                        </div>
                      </div>

                      {/* Emergency Contacts */}
                      <div>
                        <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-neutral-700">
                          <Phone className="h-4 w-4 text-accent" />
                          {tp("emergencyContact")}
                        </h4>
                        <div className="space-y-2">
                          {child.emergencyContacts.map((contact, i) => (
                            <div key={i} className="text-sm text-neutral-600">
                              <p className="font-medium">{contact.name}</p>
                              <p className="text-xs text-neutral-500">
                                {contact.phone} &middot; {contact.relationship}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Consent & Actions */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-neutral-200 pt-4">
                      {child.consentForms?.length > 0 ? (
                        <Badge variant="success">
                          <Shield className="mr-1 h-3 w-3" />
                          {isTh ? "ลงนามแล้ว" : "Consent Signed"}
                        </Badge>
                      ) : (
                        <Badge variant="warning">
                          <Shield className="mr-1 h-3 w-3" />
                          {isTh ? "ยังไม่ลงนาม" : "Consent Required"}
                        </Badge>
                      )}
                      <div className="ml-auto flex gap-2">
                        <Button variant="outline" size="sm">
                          <BookOpen className="h-3.5 w-3.5" />
                          {tp("progress")}
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit3 className="h-3.5 w-3.5" />
                          {t("common.edit")}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
