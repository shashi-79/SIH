import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Shield, User, Settings } from "lucide-react";

type UserRole = "USER" | "AUTH0" | "AUTH1" | "AUTH2" | "AUTH3" | "AUTH4" | "MANAGER";

interface RoleSwitcherProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  onModeSwitch: (mode: "user" | "authority") => void;
  currentMode: "user" | "authority";
}

export function RoleSwitcher({ 
  currentRole, 
  onRoleChange, 
  onModeSwitch, 
  currentMode 
}: RoleSwitcherProps) {
  const roleDescriptions = {
    USER: "Land owner - Submit carbon area registrations",
    AUTH0: "Initial reviewer - Validate submissions for completeness",
    AUTH1: "Registrar - Verify ownership and establish baseline",
    AUTH2: "AI verifier - Consensus on carbon quantification", 
    AUTH3: "Converter - Manage credit conversions and transfers",
    AUTH4: "Manager - Governance and role assignments",
    MANAGER: "System manager - Full system administration"
  };

  const authorityRoles: UserRole[] = ["AUTH0", "AUTH1", "AUTH2", "AUTH3", "AUTH4", "MANAGER"];
  const isAuthority = authorityRoles.includes(currentRole);

  return (
    <Card className="w-full max-w-md" data-testid="role-switcher">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Settings className="h-5 w-5" />
          Role & Interface
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Role Display */}
        <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
          <div className="flex items-center gap-2">
            {isAuthority ? (
              <Shield className="h-4 w-4 text-primary" />
            ) : (
              <User className="h-4 w-4 text-blue-500" />
            )}
            <span className="font-medium">{currentRole}</span>
          </div>
          <Badge variant={isAuthority ? "default" : "secondary"}>
            {isAuthority ? "Authority" : "User"}
          </Badge>
        </div>

        {/* Role Description */}
        <p className="text-sm text-muted-foreground">
          {roleDescriptions[currentRole]}
        </p>

        {/* Role Selector */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Switch Role:</label>
          <Select value={currentRole} onValueChange={(value: UserRole) => onRoleChange(value)}>
            <SelectTrigger data-testid="select-role">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="USER">USER - Land Owner</SelectItem>
              <SelectItem value="AUTH0">AUTH0 - Initial Reviewer</SelectItem>
              <SelectItem value="AUTH1">AUTH1 - Registrar</SelectItem>
              <SelectItem value="AUTH2">AUTH2 - AI Verifier</SelectItem>
              <SelectItem value="AUTH3">AUTH3 - Converter</SelectItem>
              <SelectItem value="AUTH4">AUTH4 - Manager</SelectItem>
              <SelectItem value="MANAGER">MANAGER - System Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Interface Mode Switcher */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Interface Mode:</label>
          <div className="flex gap-2">
            <Button
              variant={currentMode === "user" ? "default" : "outline"}
              size="sm"
              className="flex-1"
              onClick={() => onModeSwitch("user")}
              data-testid="button-mode-user"
            >
              <User className="h-3 w-3 mr-1" />
              User View
            </Button>
            <Button
              variant={currentMode === "authority" ? "default" : "outline"}
              size="sm"
              className="flex-1"
              onClick={() => onModeSwitch("authority")}
              disabled={!isAuthority}
              data-testid="button-mode-authority"
            >
              <Shield className="h-3 w-3 mr-1" />
              Authority View
            </Button>
          </div>
        </div>

        {!isAuthority && currentMode === "authority" && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              Authority interface requires an authority role (AUTH0-AUTH4 or MANAGER)
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}