import { useEffect, useState } from "react";
import { Box, Paper, Typography, Divider } from "@mui/material";

import { ProfileCard } from "../../entities/profile/ProfileCard";
import { EditProfile } from "../../features/editProfile/EditProfile";

import { apiRequest } from "../../shared/api/ApiClient";
import { SERVICES } from "../../types/Services";

import type {
  EmployeeProfile,
  UpdateEmployeeProfileDto,
} from "../../shared/api/types/UserProfile";

export const ProfilePage = () => {
  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const loadProfile = async () => {
    try {
      const data = await apiRequest<EmployeeProfile>(
        SERVICES.CORE,
        "/profile"
      );
      setProfile(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSave = async (dto: UpdateEmployeeProfileDto) => {
    const data = await apiRequest<EmployeeProfile>(
      SERVICES.CORE,
      "/profile",
      {
        method: "PUT",
        body: dto,
      }
    );

    setProfile(data);
  };

  return (
    <Box sx={{ maxWidth: 1400, mx: "auto", p: 3 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5">Профиль</Typography>

        <Divider sx={{ my: 2 }} />

        {!profile ? (
          <Typography>Loading...</Typography>
        ) : (
          <ProfileCard profile={profile} onEdit={() => setIsEditing(true)} />
        )}

        {isEditing && profile && (
          <EditProfile
            profile={profile}
            onClose={() => setIsEditing(false)}
            onSave={handleSave}
          />
        )}
      </Paper>
    </Box>
  );
};