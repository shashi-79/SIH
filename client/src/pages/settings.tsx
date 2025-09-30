import { useState, useEffect } from "react";
import { useAccount, useChainId } from "wagmi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WalletConnect } from "@/components/wallet-connect";
import { ThemeToggle } from "@/components/theme-toggle";
import { 
  Settings as SettingsIcon, 
  Palette, 
  Network, 
  Bell, 
  Wallet, 
  Shield, 
  RefreshCw,
  User,
  Save,
  RotateCcw
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getNetworkName } from "@/lib/web3-config";

type UserRole = "USER" | "AUTH0" | "AUTH1" | "AUTH2" | "AUTH3" | "AUTH4" | "MANAGER";

interface SettingsData {
  theme: "light" | "dark" | "system";
  autoRefresh: boolean;
  refreshInterval: number;
  notifications: boolean;
  soundEnabled: boolean;
  compactMode: boolean;
  showAdvanced: boolean;
  defaultRole: UserRole;
  networkPreference: string;
}

export default function Settings() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { toast } = useToast();

  const [settings, setSettings] = useState<SettingsData>({
    theme: "system",
    autoRefresh: true,
    refreshInterval: 5000,
    notifications: true,
    soundEnabled: false,
    compactMode: false,
    showAdvanced: false,
    defaultRole: "USER",
    networkPreference: "localhost"
  });

  const [hasChanges, setHasChanges] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem("app-settings");
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(prev => ({ ...prev, ...parsed }));
      } catch (error) {
        console.error("Failed to parse saved settings:", error);
      }
    }
  }, []);

  // Track changes
  const updateSetting = <K extends keyof SettingsData>(key: K, value: SettingsData[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const saveSettings = () => {
    try {
      localStorage.setItem("app-settings", JSON.stringify(settings));
      setHasChanges(false);
      toast({
        title: "Settings Saved",
        description: "Your preferences have been saved successfully.",
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    }
  };

  const resetSettings = () => {
    const defaultSettings: SettingsData = {
      theme: "system",
      autoRefresh: true,
      refreshInterval: 5000,
      notifications: true,
      soundEnabled: false,
      compactMode: false,
      showAdvanced: false,
      defaultRole: "USER",
      networkPreference: "localhost"
    };
    setSettings(defaultSettings);
    setHasChanges(true);
    toast({
      title: "Settings Reset",
      description: "All settings have been reset to defaults.",
    });
  };

  const roleDescriptions = {
    USER: "Land owner - Submit carbon area registrations",
    AUTH0: "Initial reviewer - Validate submissions for completeness",
    AUTH1: "Registrar - Verify ownership and establish baseline",
    AUTH2: "AI verifier - Consensus on carbon quantification", 
    AUTH3: "Converter - Manage credit conversions and transfers",
    AUTH4: "Manager - Governance and role assignments",
    MANAGER: "System manager - Full system administration"
  };

  return (
    <div className="space-y-6" data-testid="page-settings">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">
            Configure your application preferences and account settings
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <Badge variant="secondary" data-testid="badge-unsaved-changes">
              Unsaved Changes
            </Badge>
          )}
          <Button
            variant="outline"
            onClick={resetSettings}
            data-testid="button-reset-settings"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button
            onClick={saveSettings}
            disabled={!hasChanges}
            data-testid="button-save-settings"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Wallet & Network Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Wallet & Network
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Wallet Connection</Label>
              <WalletConnect onConnect={(address, role) => {
                updateSetting("defaultRole", role as UserRole);
                toast({
                  title: "Wallet Connected",
                  description: `Connected as ${role}`,
                });
              }} />
            </div>

            {isConnected && (
              <div className="space-y-2">
                <Label>Current Network</Label>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" data-testid="badge-current-network">
                    {getNetworkName(chainId)}
                  </Badge>
                  <Badge variant="secondary">
                    Chain ID: {chainId}
                  </Badge>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="network-preference">Preferred Network</Label>
              <Select 
                value={settings.networkPreference} 
                onValueChange={(value) => updateSetting("networkPreference", value)}
              >
                <SelectTrigger data-testid="select-network-preference">
                  <SelectValue placeholder="Select network" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="localhost">Localhost</SelectItem>
                  <SelectItem value="sepolia">Sepolia Testnet</SelectItem>
                  <SelectItem value="mainnet">Ethereum Mainnet</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Theme & Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Theme & Appearance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Theme Toggle</Label>
                <p className="text-sm text-muted-foreground">
                  Switch between light and dark themes
                </p>
              </div>
              <ThemeToggle />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="compact-mode">Compact Mode</Label>
                <p className="text-sm text-muted-foreground">
                  Reduce spacing for more information density
                </p>
              </div>
              <Switch
                id="compact-mode"
                checked={settings.compactMode}
                onCheckedChange={(checked) => updateSetting("compactMode", checked)}
                data-testid="switch-compact-mode"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="show-advanced">Show Advanced Features</Label>
                <p className="text-sm text-muted-foreground">
                  Display technical details and advanced controls
                </p>
              </div>
              <Switch
                id="show-advanced"
                checked={settings.showAdvanced}
                onCheckedChange={(checked) => updateSetting("showAdvanced", checked)}
                data-testid="switch-show-advanced"
              />
            </div>
          </CardContent>
        </Card>

        {/* Role & Permissions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Role & Permissions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="default-role">Default Role</Label>
              <Select 
                value={settings.defaultRole} 
                onValueChange={(value: UserRole) => updateSetting("defaultRole", value)}
              >
                <SelectTrigger data-testid="select-default-role">
                  <SelectValue placeholder="Select default role" />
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
              <p className="text-sm text-muted-foreground">
                {roleDescriptions[settings.defaultRole]}
              </p>
            </div>

            {isConnected && address && (
              <div className="p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <User className="h-4 w-4" />
                  <span className="font-medium">Connected Account</span>
                </div>
                <code className="text-sm font-mono">
                  {address.slice(0, 10)}...{address.slice(-8)}
                </code>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Application Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SettingsIcon className="h-5 w-5" />
              Application Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="auto-refresh">Auto Refresh</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically refresh data and network status
                </p>
              </div>
              <Switch
                id="auto-refresh"
                checked={settings.autoRefresh}
                onCheckedChange={(checked) => updateSetting("autoRefresh", checked)}
                data-testid="switch-auto-refresh"
              />
            </div>

            {settings.autoRefresh && (
              <div className="space-y-2">
                <Label htmlFor="refresh-interval">Refresh Interval (ms)</Label>
                <Input
                  id="refresh-interval"
                  type="number"
                  min="1000"
                  max="60000"
                  step="1000"
                  value={settings.refreshInterval}
                  onChange={(e) => updateSetting("refreshInterval", parseInt(e.target.value) || 5000)}
                  data-testid="input-refresh-interval"
                />
                <p className="text-sm text-muted-foreground">
                  Current: {settings.refreshInterval / 1000} seconds
                </p>
              </div>
            )}

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="notifications">Enable Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Show toast notifications for important events
                </p>
              </div>
              <Switch
                id="notifications"
                checked={settings.notifications}
                onCheckedChange={(checked) => updateSetting("notifications", checked)}
                data-testid="switch-notifications"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="sound-enabled">Sound Effects</Label>
                <p className="text-sm text-muted-foreground">
                  Play sounds for notifications and alerts
                </p>
              </div>
              <Switch
                id="sound-enabled"
                checked={settings.soundEnabled}
                onCheckedChange={(checked) => updateSetting("soundEnabled", checked)}
                data-testid="switch-sound-enabled"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Network Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Network className="h-5 w-5" />
            Network & Connection Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="font-medium">Wallet</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {isConnected ? 'Connected' : 'Disconnected'}
              </p>
            </div>
            
            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="font-medium">API</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Connected
              </p>
            </div>
            
            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className="font-medium">P2P Network</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Discovering
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}