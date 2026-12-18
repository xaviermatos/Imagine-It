import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  Bookmark,
  Cloud,
  HardDrive,
  Trash2,
  FolderOpen,
  UploadCloud,
  LogIn,
  ChevronDown,
  ChevronUp,
  Check,
  AlertCircle,
  X,
} from 'lucide-react';
import { SavedWorkspace } from '../utils/workspaces';

interface WorkspaceBarProps {
  user: User | null;
  onSignIn: () => Promise<void>;
  isSigningIn: boolean;
  localWorkspaces: SavedWorkspace[];
  cloudWorkspaces: SavedWorkspace[];
  onSaveCurrent: () => Promise<void>;
  onLoadWorkspace: (ws: SavedWorkspace) => void;
  onDeleteWorkspace: (ws: SavedWorkspace) => Promise<void>;
  onTransferLocalToCloud: () => Promise<void>;
  canSaveCurrent: boolean;
  isBusy: boolean;
  statusMessage: string | null;
  errorMessage: string | null;
  onDismissBanner: () => void;
  showTransferBanner: boolean;
  onDismissTransferBanner: () => void;
}

export const WorkspaceBar: React.FC<WorkspaceBarProps> = ({
  user,
  onSignIn,
  isSigningIn,
  localWorkspaces,
  cloudWorkspaces,
  onSaveCurrent,
  onLoadWorkspace,
  onDeleteWorkspace,
  onTransferLocalToCloud,
  canSaveCurrent,
  isBusy,
  statusMessage,
  errorMessage,
  onDismissBanner,
  showTransferBanner,
  onDismissTransferBanner,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const displayedList = user ? cloudWorkspaces : localWorkspaces;
  const totalCount = user ? cloudWorkspaces.length : localWorkspaces.length;

  return (
    <div className="space-y-3">
      {/* Local-to-Cloud Transfer Banner (when signed in with existing local saves) */}
      {user && showTransferBanner && localWorkspaces.length > 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-emerald-500/10 border border-amber-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-start gap-2.5 text-xs">
            <UploadCloud className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-neutral-900 dark:text-white">
                Transfer {localWorkspaces.length} Local Saved Campaign{localWorkspaces.length === 1 ? '' : 's'} to Google Cloud?
              </p>
              <p className="text-neutral-600 dark:text-neutral-300 mt-0.5">
                You have saved product setups in this browser. Sync them privately to your Google account so you can access them from any device.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onTransferLocalToCloud}
              disabled={isBusy}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-neutral-950 shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>{isBusy ? 'Transferring...' : 'Transfer to Cloud'}</span>
            </button>
            <button
              type="button"
              onClick={onDismissTransferBanner}
              className="p-2 rounded-xl text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Compact Saved Workspaces Bar */}
      <div className="bg-white/95 dark:bg-neutral-900/90 border border-stone-200 dark:border-neutral-800 rounded-2xl p-4 shadow-md shadow-stone-200/40 dark:shadow-none backdrop-blur-sm transition-colors duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/15 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25">
              {user ? <Cloud className="w-4 h-4" /> : <HardDrive className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white font-heading flex items-center gap-2">
                <span>{user ? 'Cloud Saved Campaigns' : 'Local Saved Campaigns (Guest)'}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border border-stone-200 dark:border-neutral-700">
                  {totalCount}
                </span>
              </h3>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                {user
                  ? `Synced privately to ${user.email}`
                  : 'Saved in this browser. Sign in with Google anytime to sync to the cloud.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!user && (
              <button
                type="button"
                onClick={onSignIn}
                disabled={isSigningIn}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 dark:bg-neutral-950 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-stone-300/80 dark:border-neutral-700/80 flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <LogIn className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                <span>{isSigningIn ? 'Signing in...' : 'Sign in for Cloud Sync'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onSaveCurrent}
              disabled={!canSaveCurrent || isBusy}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-neutral-950 shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              title={
                canSaveCurrent
                  ? 'Save current product brief, mediums, and taglines'
                  : 'Enter a Product Name and Description first to save'
              }
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{user ? 'Save to Cloud' : 'Save Locally'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 dark:bg-neutral-950 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-stone-200 dark:border-neutral-800 flex items-center gap-1 transition-colors"
            >
              <span>{isOpen ? 'Hide Saved' : `View Saved (${totalCount})`}</span>
              {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Feedback Banners */}
        {statusMessage && (
          <div className="mt-3 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{statusMessage}</span>
            </span>
            <button type="button" onClick={onDismissBanner} className="text-emerald-600 dark:text-emerald-400 hover:opacity-75">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="mt-3 p-2.5 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-700 dark:text-red-300 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMessage}</span>
            </span>
            <button type="button" onClick={onDismissBanner} className="text-red-600 dark:text-red-400 hover:opacity-75">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Saved Workspaces Drawer */}
        {isOpen && (
          <div className="mt-4 pt-3 border-t border-stone-200 dark:border-neutral-800 space-y-2">
            {displayedList.length === 0 ? (
              <p className="text-xs text-neutral-500 dark:text-neutral-400 py-2 text-center">
                No saved campaigns yet. Fill in your product details below and click &ldquo;{user ? 'Save to Cloud' : 'Save Locally'}&rdquo;.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {displayedList.map((ws) => (
                  <div
                    key={ws.id}
                    className="p-3 rounded-xl bg-stone-50 dark:bg-neutral-950/70 border border-stone-200 dark:border-neutral-800 flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                          {ws.name}
                        </h4>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase shrink-0 ${
                            ws.source === 'cloud'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25'
                          }`}
                        >
                          {ws.source === 'cloud' ? 'Cloud' : 'Local'}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-2 mt-1">
                        {ws.description}
                      </p>
                      <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-1">
                        {ws.selectedMediumIds.length} mediums &bull;{' '}
                        {new Date(ws.updatedAtMs).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-200/70 dark:border-neutral-800/80">
                      <button
                        type="button"
                        onClick={() => onLoadWorkspace(ws)}
                        className="flex-1 py-1 px-2.5 rounded-lg text-[11px] font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 flex items-center justify-center gap-1 transition-colors"
                      >
                        <FolderOpen className="w-3 h-3" />
                        <span>Load Setup</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteWorkspace(ws)}
                        disabled={isBusy}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Delete saved campaign"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
