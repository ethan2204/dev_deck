"use client";

import { useCallback, useState } from "react";
import { CvPreviewPanel } from "@/frontend/components/cv/CvPreviewPanel";
import { ProfileForm } from "@/frontend/components/profile/ProfileForm";
import type { Profile, TemplateId } from "@/shared/types/profile";

type DashboardWorkspaceProps = {
  initialProfile: Profile;
};

/**
 * Interactive dashboard workspace synchronizing live profile form edits with the A4 CV preview.
 */
export function DashboardWorkspace({
  initialProfile,
}: DashboardWorkspaceProps) {
  const [liveProfile, setLiveProfile] = useState<Profile>(initialProfile);

  const handleProfileChange = useCallback((updated: Profile) => {
    setLiveProfile(updated);
  }, []);

  const handleTemplateChange = useCallback((templateId: TemplateId) => {
    setLiveProfile((prev) => ({ ...prev, template_id: templateId }));
  }, []);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] print:block">
      <div className="no-print">
        <ProfileForm
          initialProfile={initialProfile}
          onProfileChange={handleProfileChange}
          externalTemplateId={liveProfile.template_id}
        />
      </div>

      <div className="lg:sticky lg:top-6 lg:self-start print:static">
        <CvPreviewPanel
          profile={liveProfile}
          onTemplateChange={handleTemplateChange}
        />
      </div>
    </div>
  );
}
