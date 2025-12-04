import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "./ui/dialog";
import { Button } from "./ui/button";
import { Palette, Check } from "lucide-react";

interface Theme {
  id: string;
  name: string;
  class: string;
  preview: {
    background: string;
    primary: string;
    accent: string;
  };
}

const themes: Theme[] = [
  {
    id: "light",
    name: "Light",
    class: "",
    preview: {
      background: "#ffffff",
      primary: "#030213",
      accent: "#ececf0",
    },
  },
  {
    id: "dark",
    name: "Dark",
    class: "dark",
    preview: {
      background: "#252525",
      primary: "#fbfbfb",
      accent: "#454545",
    },
  },
  {
    id: "blue",
    name: "Ocean Blue",
    class: "theme-blue",
    preview: {
      background: "#f0f9ff",
      primary: "#0369a1",
      accent: "#bae6fd",
    },
  },
  {
    id: "green",
    name: "Forest Green",
    class: "theme-green",
    preview: {
      background: "#f0fdf4",
      primary: "#15803d",
      accent: "#bbf7d0",
    },
  },
  {
    id: "purple",
    name: "Royal Purple",
    class: "theme-purple",
    preview: {
      background: "#faf5ff",
      primary: "#7e22ce",
      accent: "#e9d5ff",
    },
  },
  {
    id: "rose",
    name: "Rose Gold",
    class: "theme-rose",
    preview: {
      background: "#fff1f2",
      primary: "#be123c",
      accent: "#fecdd3",
    },
  },
];

export function ThemeSelector() {
  const [selectedTheme, setSelectedTheme] = useState<string>(() => {
    return localStorage.getItem("workout-theme") || "light";
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const theme = themes.find(t => t.id === selectedTheme);
    if (theme) {
      // Remove all theme classes
      themes.forEach(t => {
        if (t.class) {
          document.documentElement.classList.remove(t.class);
        }
      });
      // Add selected theme class
      if (theme.class) {
        document.documentElement.classList.add(theme.class);
      }
      localStorage.setItem("workout-theme", selectedTheme);
    }
  }, [selectedTheme]);

  const handleThemeChange = (themeId: string) => {
    setSelectedTheme(themeId);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="lg"
          className="w-full h-12 sm:h-11 gap-2"
        >
          <Palette className="size-4" />
          Color Scheme
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Choose Color Scheme</DialogTitle>
          <DialogDescription>Select a color scheme for the app.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 py-4">
          {themes.map((theme) => (
            <button
              key={theme.id}
              onClick={() => handleThemeChange(theme.id)}
              className="relative p-4 rounded-lg border-2 transition-all hover:scale-105"
              style={{
                borderColor: selectedTheme === theme.id ? theme.preview.primary : "transparent",
                backgroundColor: theme.preview.background,
              }}
            >
              {selectedTheme === theme.id && (
                <div
                  className="absolute top-2 right-2 rounded-full p-1"
                  style={{ backgroundColor: theme.preview.primary }}
                >
                  <Check className="size-3" style={{ color: theme.preview.background }} />
                </div>
              )}
              <div className="flex flex-col gap-2 items-start">
                <div className="flex gap-1.5 mb-1">
                  <div
                    className="size-6 rounded-full border"
                    style={{ backgroundColor: theme.preview.primary }}
                  />
                  <div
                    className="size-6 rounded-full border"
                    style={{ backgroundColor: theme.preview.accent }}
                  />
                </div>
                <span
                  className="text-sm font-medium"
                  style={{ color: theme.preview.primary }}
                >
                  {theme.name}
                </span>
              </div>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}