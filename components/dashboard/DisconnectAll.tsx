"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function DisconnectAll() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function disconnect() {
    setPending(true);
    setError(false);
    try {
      const response = await fetch("/api/auth/logout-all", {
        method: "POST",
        headers: { "X-Confirm-Logout": "all" },
      });
      if (response.status === 401 || response.status === 204) {
        window.location.replace("/auth/login");
        return;
      }
      setError(true);
    } catch {
      setError(true);
    }
    setPending(false);
  }

  return (
    <div className="flex justify-end">
      <AlertDialog open={open} onOpenChange={(value) => {
        if (!pending) {
          setOpen(value);
          setError(false);
        }
      }}>
        <AlertDialogTrigger asChild>
          <Button variant="outline" className="text-destructive hover:text-destructive">
            <LogOut aria-hidden="true" /> Déconnecter tous les utilisateurs
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Déconnecter tous les utilisateurs ?</AlertDialogTitle>
            <AlertDialogDescription>
              Toutes les sessions prendront fin sur tous les appareils, y compris le vôtre.
              Chaque utilisateur devra se reconnecter avec son mot de passe actuel.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && <p role="alert" className="text-sm text-destructive">
            Impossible de confirmer la déconnexion. Veuillez réessayer.
          </p>}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Annuler</AlertDialogCancel>
            <Button variant="destructive" disabled={pending} onClick={disconnect}>
              {pending ? "Déconnexion…" : "Tout déconnecter"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
