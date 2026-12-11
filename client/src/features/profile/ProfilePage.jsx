import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Avatar from "../../components/Avatar";
import { readImage } from "../../lib/utils";
import { useAuth } from "../auth/AuthContext";

export default function ProfilePage() {
  const { authUser, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(authUser.fullName);
  const [bio, setBio] = useState(authUser.bio || "");
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);

  const pickPhoto = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      setPhoto(await readImage(file));
    } catch (error) {
      toast.error(error.message);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    const saved = await updateProfile({ fullName, bio, profilePic: photo });
    setSaving(false);
    if (saved) navigate("/");
  };

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <form onSubmit={submit} className="w-full max-w-md animate-pop space-y-5 rounded-2xl border border-line bg-panel p-6 sm:p-8">
        <div className="flex items-center gap-2">
          <Link to="/" aria-label="Back to chats" className="icon-btn -ml-2"><ArrowLeft className="size-5" /></Link>
          <h1 className="text-xl font-semibold">Your profile</h1>
        </div>

        <div className="flex justify-center">
          <label className="relative cursor-pointer rounded-full focus-within:outline-2 focus-within:outline-accent" title="Change photo">
            <Avatar user={{ fullName, profilePic: photo || authUser.profilePic }} size="lg" />
            <span className="absolute right-0 bottom-0 rounded-full bg-accent p-2 text-white"><Camera className="size-4" /></span>
            <input type="file" accept="image/*" onChange={pickPhoto} className="sr-only" aria-label="Change photo" />
          </label>
        </div>

        <label className="block space-y-1.5 text-sm">
          <span>Full name</span>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} required className="field" />
        </label>
        <label className="block space-y-1.5 text-sm">
          <span>Bio</span>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} maxLength={150} placeholder="A line about you" className="field resize-none" />
          <span className="block text-right text-xs text-muted">{bio.length}/150</span>
        </label>

        <button className="btn w-full" disabled={saving}>
          {saving && <Loader2 className="size-4 animate-spin" />} Save changes
        </button>
      </form>
    </main>
  );
}
