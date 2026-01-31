import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function TeamInvitePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error" | "auth_required">("loading");
  const [teamName, setTeamName] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setErrorMessage(t("studyHub.teams.invite.invalidToken"));
      return;
    }

    if (!user) {
      setStatus("auth_required");
      return;
    }

    acceptInvite();
  }, [token, user]);

  const acceptInvite = async () => {
    try {
      const response = await supabase.functions.invoke("team-accept-invite", {
        body: { token },
      });

      if (response.error) {
        throw response.error;
      }

      setTeamName(response.data.team_name || "");
      setStatus("success");

      // Redirect to team after 2 seconds
      setTimeout(() => {
        navigate(`/student/dashboard/teams/${response.data.team_id}`);
      }, 2000);
    } catch (error: unknown) {
      console.error("Failed to accept invite:", error);
      setStatus("error");
      const errorMessage = error instanceof Error ? error.message : t("studyHub.teams.invite.error");
      setErrorMessage(errorMessage);
    }
  };

  const handleLogin = () => {
    // Store the invite URL to redirect back after login
    sessionStorage.setItem("invite_redirect", window.location.href);
    navigate("/auth");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <CardTitle>
            {status === "loading" && t("studyHub.teams.invite.processing")}
            {status === "success" && t("studyHub.teams.invite.success")}
            {status === "error" && t("studyHub.teams.invite.failed")}
            {status === "auth_required" && t("studyHub.teams.invite.loginRequired")}
          </CardTitle>
          <CardDescription>
            {status === "success" && t("studyHub.teams.invite.successDescription", { name: teamName })}
            {status === "auth_required" && t("studyHub.teams.invite.loginDescription")}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          {status === "loading" && (
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          )}
          {status === "success" && (
            <CheckCircle className="h-12 w-12 text-green-500" />
          )}
          {status === "error" && (
            <>
              <XCircle className="h-12 w-12 text-destructive" />
              <p className="text-sm text-muted-foreground text-center">{errorMessage}</p>
              <Button onClick={() => navigate("/student/dashboard/teams")}>
                {t("studyHub.teams.backToTeams")}
              </Button>
            </>
          )}
          {status === "auth_required" && (
            <Button onClick={handleLogin} className="w-full">
              {t("auth.signIn")}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
