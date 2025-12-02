import { useState } from "react";
import { Plus, Filter, Maximize2, Minimize2, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface BlockConfig {
  id: string;
  title: string;
  component: React.ComponentType<any>;
  canAdd?: boolean;
  canFilter?: boolean;
  canFullscreen?: boolean;
  onAdd?: () => void;
  onFilter?: () => void;
  filterComponent?: React.ReactNode;
}

export interface BlockOption {
  id: string;
  label: string;
}

interface BlockProps {
  config: BlockConfig;
  alternativeBlocks?: BlockOption[];
  onBlockChange?: (blockId: string) => void;
  componentProps?: any;
}

export function Block({ config, alternativeBlocks, onBlockChange, componentProps }: BlockProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isScrollLocked, setIsScrollLocked] = useState(false);
  const BlockComponent = config.component;

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const toggleScrollLock = () => {
    setIsScrollLocked(!isScrollLocked);
  };

  return (
    <Card 
      className={`flex flex-col max-w-full overflow-hidden ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''}`}
    >
      {/* Block Header */}
      <div className="flex items-center justify-between p-2 sm:p-4 border-b min-h-[48px]">
        <div className="flex items-center gap-1 sm:gap-2 flex-1 min-w-0">
          <h3 className="font-semibold text-sm sm:text-base truncate">{config.title}</h3>
          
          {/* Block Switcher Dropdown */}
          {alternativeBlocks && alternativeBlocks.length > 0 && onBlockChange && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-9 sm:h-10 w-9 sm:w-10 p-0 flex-shrink-0 touch-manipulation min-w-[36px] min-h-[36px]">
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {alternativeBlocks.map((option) => (
                  <DropdownMenuItem
                    key={option.id}
                    onClick={() => onBlockChange(option.id)}
                  >
                    {option.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
          {config.canAdd && config.onAdd && (
            <Button
              variant="ghost"
              size="icon"
              onClick={config.onAdd}
              title="Ajouter"
              className="h-9 w-9 sm:h-10 sm:w-10 min-w-[36px] touch-manipulation"
            >
              <Plus className="w-4 h-4" />
            </Button>
          )}
          
          {config.canFilter && (
            config.filterComponent ? (
              config.filterComponent
            ) : config.onFilter ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={config.onFilter}
                title="Filtrer"
                className="h-9 w-9 sm:h-10 sm:w-10 min-w-[36px] touch-manipulation"
              >
                <Filter className="w-4 h-4" />
              </Button>
            ) : null
          )}
          
          {config.canFullscreen !== false && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleFullscreen}
              title={isFullscreen ? "Réduire" : "Agrandir"}
              className="h-9 w-9 sm:h-10 sm:w-10 min-w-[36px] touch-manipulation"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </Button>
          )}
          
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleScrollLock}
            title={isScrollLocked ? "Déverrouiller le scroll" : "Verrouiller le scroll"}
            className="h-9 w-9 sm:h-10 sm:w-10 min-w-[36px] touch-manipulation text-base"
          >
            {isScrollLocked ? "🔒" : "🔓"}
          </Button>
        </div>
      </div>

      {/* Block Content */}
      <div 
        className={`${isFullscreen ? 'flex-1' : 'max-h-[300px]'} ${isScrollLocked ? 'overflow-hidden' : 'overflow-auto'}`}
      >
        <BlockComponent {...componentProps} isFullscreen={isFullscreen} />
      </div>
    </Card>
  );
}
