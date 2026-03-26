"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  LockKeyhole,
  Mail,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

function getInitials(fullName?: string | null) {
  if (!fullName) return "U";

  return fullName
    .split(" ")
    .map((name) => name[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatTimestamp(value?: string) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function ProfileManagementPage() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        toast.error("Sesi login tidak ditemukan. Silakan masuk kembali.");
        router.replace("/login");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error || !data) {
        toast.error("Profil gagal dimuat.");
        setLoading(false);
        return;
      }

      setProfile(data);
      setFullName(data.full_name);
      setEmail(user.email ?? "");
      setLoading(false);
    };

    void loadProfile();
  }, [router, supabase]);

  const handleSaveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!profile) return;

    const trimmedName = fullName.trim();
    if (!trimmedName) {
      toast.error("Nama lengkap wajib diisi.");
      return;
    }

    setSavingProfile(true);

    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: trimmedName,
      })
      .eq("id", profile.id)
      .select("*")
      .single();

    setSavingProfile(false);

    if (error || !data) {
      toast.error("Profil gagal diperbarui.");
      return;
    }

    setProfile(data);
    setFullName(data.full_name);
    window.dispatchEvent(new CustomEvent("profile-updated", { detail: data }));
    toast.success("Profil berhasil diperbarui.");
  };

  const handleChangePassword = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error(
        "Isi password lama, password baru, dan konfirmasi password terlebih dahulu."
      );
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Password baru minimal 6 karakter.");
      return;
    }

    if (currentPassword === newPassword) {
      toast.error("Password baru harus berbeda dari password lama.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi password tidak cocok.");
      return;
    }

    setSavingPassword(true);

    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email,
      password: currentPassword,
    });

    if (verifyError) {
      setSavingPassword(false);
      toast.error("Password lama tidak sesuai.");
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    setSavingPassword(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    toast.success("Password berhasil diperbarui.");
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3 text-sm text-muted-foreground shadow-sm">
          <Loader2 className="h-4 w-4 animate-spin" />
          Memuat profil...
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Profil tidak tersedia</CardTitle>
            <CardDescription>
              Data profil tidak dapat dimuat. Coba muat ulang halaman ini.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const initials = getInitials(profile.full_name);
  const roleLabel = profile.role === "admin" ? "Admin" : "Pembeli";

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Kelola Profil</h1>
        <p className="text-sm text-muted-foreground">
          Ubah informasi akun dan password Anda. Foto profil belum digunakan di
          aplikasi ini.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="border-blue-100 bg-gradient-to-br from-white to-blue-50 shadow-sm">
          <CardContent className="space-y-5 pt-4">
            <div className="flex flex-col items-center gap-3 text-center">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="bg-gradient-to-br from-blue-600 to-indigo-600 text-xl font-semibold text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <h2 className="text-lg font-semibold">{profile.full_name}</h2>
                <p className="text-sm text-muted-foreground">{email}</p>
              </div>
              <Badge variant="outline">{roleLabel}</Badge>
            </div>

            <Separator />

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3 rounded-xl bg-white/80 p-3 ring-1 ring-blue-100">
                <UserRound className="mt-0.5 h-4 w-4 text-blue-600" />
                <div>
                  <p className="font-medium">Nama lengkap</p>
                  <p className="text-muted-foreground">{profile.full_name}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-white/80 p-3 ring-1 ring-blue-100">
                <Mail className="mt-0.5 h-4 w-4 text-blue-600" />
                <div>
                  <p className="font-medium">Email akun</p>
                  <p className="text-muted-foreground">{email || "-"}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-white/80 p-3 ring-1 ring-blue-100">
                <ShieldCheck className="mt-0.5 h-4 w-4 text-blue-600" />
                <div>
                  <p className="font-medium">Terakhir diperbarui</p>
                  <p className="text-muted-foreground">
                    {formatTimestamp(profile.updated_at)}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <form onSubmit={handleSaveProfile}>
            <Card>
              <CardHeader>
                <CardTitle>Informasi Akun</CardTitle>
                <CardDescription>
                  Nama lengkap dapat diubah kapan saja. Email masih ditampilkan
                  sebagai informasi akun.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Nama lengkap</Label>
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    disabled={savingProfile}
                    placeholder="Masukkan nama lengkap"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      value={email}
                      readOnly
                      className="bg-muted/60 text-muted-foreground"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">Peran</Label>
                    <Input
                      id="role"
                      value={roleLabel}
                      readOnly
                      className="bg-muted/60 text-muted-foreground"
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="justify-end">
                <Button
                  type="submit"
                  className="gap-2"
                  disabled={savingProfile}
                >
                  {savingProfile ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Simpan perubahan
                </Button>
              </CardFooter>
            </Card>
          </form>

          <form onSubmit={handleChangePassword}>
            <Card>
              <CardHeader>
                <CardTitle>Ubah Password</CardTitle>
                <CardDescription>
                  Masukkan password lama untuk memverifikasi perubahan password.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Password lama</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={currentPassword}
                    onChange={(event) =>
                      setCurrentPassword(event.target.value)
                    }
                    disabled={savingPassword}
                    placeholder="Masukkan password saat ini"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">Password baru</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    disabled={savingPassword}
                    placeholder="Minimal 6 karakter"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">
                    Konfirmasi password baru
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    disabled={savingPassword}
                    placeholder="Ulangi password baru"
                  />
                </div>
              </CardContent>
              <CardFooter className="justify-end">
                <Button
                  type="submit"
                  variant="outline"
                  className="gap-2"
                  disabled={savingPassword}
                >
                  {savingPassword ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <LockKeyhole className="h-4 w-4" />
                  )}
                  Perbarui password
                </Button>
              </CardFooter>
            </Card>
          </form>
        </div>
      </div>
    </div>
  );
}
