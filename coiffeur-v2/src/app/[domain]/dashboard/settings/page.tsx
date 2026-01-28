import { Settings } from "lucide-react";

export default function SettingsPage() {
    return (
        <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="w-20 h-20 bg-white/5 rounded-[32px] flex items-center justify-center text-zinc-500 mb-6">
                <Settings className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-black text-white tracking-tighter uppercase italic mb-2">Paramètres</h2>
            <p className="text-zinc-500 max-w-md font-medium">
                Configurez votre salon, vos horaires et votre profil. Cette section sera disponible très prochainement.
            </p>
        </div>
    );
}
