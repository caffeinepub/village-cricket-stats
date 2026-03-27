import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import {
  Loader2,
  Pencil,
  PlusCircle,
  Shield,
  Trash2,
  Trophy,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Player } from "./backend.d";
import {
  useAddPlayer,
  useClearAllPlayers,
  useDeletePlayer,
  useGetPlayers,
  useUpdatePlayer,
} from "./hooks/useQueries";

const SAMPLE_PLAYERS = [
  { name: "Arjun Sharma", matchesPlayed: 22, totalRuns: 847, totalWickets: 12 },
  { name: "Ramesh Patel", matchesPlayed: 20, totalRuns: 634, totalWickets: 28 },
  { name: "Dev Choudhary", matchesPlayed: 18, totalRuns: 512, totalWickets: 8 },
  { name: "Mohan Singh", matchesPlayed: 15, totalRuns: 390, totalWickets: 35 },
  { name: "Priya Nair", matchesPlayed: 12, totalRuns: 305, totalWickets: 5 },
];

function calcBattingAvg(runs: number, matches: number): string {
  if (matches === 0) return "N/A";
  return (runs / matches).toFixed(1);
}

function calcPerformanceScore(runs: number, wickets: number): number {
  return runs + wickets * 20;
}

type FormMode = "add" | "edit";

interface PlayerFormData {
  name: string;
  matchesPlayed: string;
  totalRuns: string;
  totalWickets: string;
}

const emptyForm: PlayerFormData = {
  name: "",
  matchesPlayed: "",
  totalRuns: "",
  totalWickets: "",
};

export default function App() {
  const { data: players = [], isLoading } = useGetPlayers();
  const addPlayer = useAddPlayer();
  const updatePlayer = useUpdatePlayer();
  const deletePlayer = useDeletePlayer();
  const clearAll = useClearAllPlayers();

  const [modalOpen, setModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>("add");
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [form, setForm] = useState<PlayerFormData>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Player | null>(null);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const seededRef = useRef(false);

  // Seed sample data when empty
  useEffect(() => {
    if (!isLoading && players.length === 0 && !seededRef.current) {
      seededRef.current = true;
      const seedAll = async () => {
        for (const p of SAMPLE_PLAYERS) {
          await addPlayer.mutateAsync(p).catch(() => {});
        }
      };
      seedAll();
    }
  }, [isLoading, players.length, addPlayer]);

  const openAddModal = () => {
    setFormMode("add");
    setEditingPlayer(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (player: Player) => {
    setFormMode("edit");
    setEditingPlayer(player);
    setForm({
      name: player.name,
      matchesPlayed: Number(player.matchesPlayed).toString(),
      totalRuns: Number(player.totalRuns).toString(),
      totalWickets: Number(player.totalWickets).toString(),
    });
    setModalOpen(true);
  };

  const handleFormSubmit = async () => {
    const matchesPlayed = Number.parseInt(form.matchesPlayed) || 0;
    const totalRuns = Number.parseInt(form.totalRuns) || 0;
    const totalWickets = Number.parseInt(form.totalWickets) || 0;

    if (formMode === "add") {
      if (!form.name.trim()) {
        toast.error("Player name is required");
        return;
      }
      await addPlayer.mutateAsync({
        name: form.name.trim(),
        matchesPlayed,
        totalRuns,
        totalWickets,
      });
      toast.success(`${form.name} added to the squad!`);
    } else if (editingPlayer) {
      await updatePlayer.mutateAsync({
        id: editingPlayer.id,
        matchesPlayed,
        totalRuns,
        totalWickets,
      });
      toast.success("Player stats updated!");
    }
    setModalOpen(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deletePlayer.mutateAsync(deleteTarget.id);
    toast.success(`${deleteTarget.name} removed from the squad.`);
    setDeleteTarget(null);
  };

  const handleClearAll = async () => {
    await clearAll.mutateAsync();
    toast.success("All player data cleared.");
    setClearConfirmOpen(false);
    seededRef.current = false;
  };

  const topBatsman =
    players.length > 0
      ? players.reduce((a, b) =>
          Number(a.totalRuns) >= Number(b.totalRuns) ? a : b,
        )
      : null;

  const topBowler =
    players.length > 0
      ? players.reduce((a, b) =>
          Number(a.totalWickets) >= Number(b.totalWickets) ? a : b,
        )
      : null;

  const isPending = addPlayer.isPending || updatePlayer.isPending;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Toaster />

      {/* Header */}
      <header className="sticky top-0 z-30 bg-cricket-green shadow-md">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏏</span>
            <span className="font-bold text-white text-base sm:text-lg tracking-tight">
              Village Cricket Legends
            </span>
          </div>
          <Button
            data-ocid="player.open_modal_button"
            onClick={openAddModal}
            className="bg-cricket-gold text-foreground font-semibold hover:bg-cricket-gold/80 border-0 text-sm px-3 py-1.5 h-auto"
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Add Player
          </Button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6 space-y-6">
        {/* Season Highlights */}
        {players.length > 0 && (
          <section>
            <h2 className="font-bold text-xl sm:text-2xl text-cricket-green mb-3">
              Season Highlights
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {/* Top Batsman */}
              <div
                data-ocid="highlights.card"
                className="bg-white rounded-xl shadow-card p-4 border border-border"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Trophy className="w-5 h-5 text-cricket-gold" />
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Top Batsman
                  </span>
                </div>
                {topBatsman ? (
                  <>
                    <p className="font-bold text-base text-foreground truncate">
                      {topBatsman.name}
                    </p>
                    <p className="text-cricket-gold font-semibold text-sm">
                      {Number(topBatsman.totalRuns)} runs
                    </p>
                  </>
                ) : (
                  <p className="text-muted-foreground text-sm">No data yet</p>
                )}
              </div>

              {/* Top Bowler */}
              <div
                data-ocid="highlights.card"
                className="bg-white rounded-xl shadow-card p-4 border border-border"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-5 h-5 text-cricket-gold" />
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Top Bowler
                  </span>
                </div>
                {topBowler ? (
                  <>
                    <p className="font-bold text-base text-foreground truncate">
                      {topBowler.name}
                    </p>
                    <p className="text-cricket-gold font-semibold text-sm">
                      {Number(topBowler.totalWickets)} wickets
                    </p>
                  </>
                ) : (
                  <p className="text-muted-foreground text-sm">No data yet</p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Leaderboard */}
        <section>
          <h2 className="font-bold text-xl sm:text-2xl text-cricket-green mb-3">
            Season Leaderboard
          </h2>
          <div className="bg-white rounded-xl shadow-card border border-border overflow-hidden">
            {/* Table header */}
            <div className="bg-cricket-cream px-4 py-2.5 grid grid-cols-[2rem_1fr_2.5rem_2.5rem_2.5rem_2.5rem_3rem_3rem] gap-1 text-xs font-bold uppercase tracking-wide text-cricket-green border-b border-border">
              <span>#</span>
              <span>Player</span>
              <span className="text-center">M</span>
              <span className="text-center">R</span>
              <span className="text-center">W</span>
              <span className="text-center">Avg</span>
              <span className="text-center bg-cricket-gold/20 rounded px-0.5">
                Score
              </span>
              <span />
            </div>

            {/* Loading */}
            {isLoading && (
              <div
                data-ocid="leaderboard.loading_state"
                className="p-4 space-y-3"
              >
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full rounded-lg" />
                ))}
              </div>
            )}

            {/* Empty state */}
            {!isLoading && players.length === 0 && (
              <div
                data-ocid="leaderboard.empty_state"
                className="py-12 text-center text-muted-foreground"
              >
                <span className="text-4xl block mb-2">🏏</span>
                <p className="font-medium">
                  No players yet. Add your first player!
                </p>
              </div>
            )}

            {/* Rows */}
            <AnimatePresence initial={false}>
              {players.map((player, index) => {
                const runs = Number(player.totalRuns);
                const wickets = Number(player.totalWickets);
                const matches = Number(player.matchesPlayed);
                const score = calcPerformanceScore(runs, wickets);
                const avg = calcBattingAvg(runs, matches);
                const isTop3 = index < 3;

                return (
                  <motion.div
                    key={player.id.toString()}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2, delay: index * 0.04 }}
                    data-ocid={`leaderboard.item.${index + 1}`}
                    className="px-4 py-2.5 grid grid-cols-[2rem_1fr_2.5rem_2.5rem_2.5rem_2.5rem_3rem_3rem] gap-1 items-center text-sm border-b border-border last:border-0 hover:bg-muted/50 transition-colors"
                  >
                    {/* Rank */}
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                        isTop3
                          ? "bg-cricket-gold text-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {index + 1}
                    </span>

                    {/* Name */}
                    <span className="font-semibold text-foreground truncate pr-1">
                      {player.name}
                    </span>

                    {/* Matches */}
                    <span className="text-center text-muted-foreground text-xs">
                      {matches}
                    </span>

                    {/* Runs */}
                    <span className="text-center text-xs font-medium">
                      {runs}
                    </span>

                    {/* Wickets */}
                    <span className="text-center text-xs font-medium">
                      {wickets}
                    </span>

                    {/* Avg */}
                    <span className="text-center text-xs text-muted-foreground">
                      {avg}
                    </span>

                    {/* Score */}
                    <span className="text-center text-xs font-bold bg-cricket-gold/15 text-cricket-green rounded px-1 py-0.5">
                      {score}
                    </span>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-0.5">
                      <button
                        type="button"
                        data-ocid={`leaderboard.edit_button.${index + 1}`}
                        onClick={() => openEditModal(player)}
                        className="p-1 rounded hover:bg-cricket-green/10 text-muted-foreground hover:text-cricket-green transition-colors"
                        aria-label={`Edit ${player.name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        data-ocid={`leaderboard.delete_button.${index + 1}`}
                        onClick={() => setDeleteTarget(player)}
                        className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                        aria-label={`Delete ${player.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </section>

        {/* Clear All */}
        <section className="pt-2 pb-4">
          <Button
            data-ocid="clear.open_modal_button"
            variant="outline"
            onClick={() => setClearConfirmOpen(true)}
            className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:border-destructive w-full sm:w-auto"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All Data
          </Button>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-cricket-green text-white/70 text-center text-xs py-4 px-4">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline text-cricket-gold/80 hover:text-cricket-gold"
        >
          caffeine.ai
        </a>
      </footer>

      {/* Add/Edit Player Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent
          data-ocid="player.dialog"
          className="max-w-sm w-[calc(100vw-2rem)] rounded-xl"
        >
          <DialogHeader>
            <DialogTitle className="text-cricket-green">
              {formMode === "add" ? "Add New Player" : "Edit Player Stats"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {formMode === "add" && (
              <div className="space-y-1.5">
                <Label htmlFor="player-name">
                  Player Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="player-name"
                  data-ocid="player.input"
                  placeholder="e.g. Arjun Sharma"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                />
              </div>
            )}
            {formMode === "edit" && (
              <div className="bg-cricket-cream/60 rounded-lg px-3 py-2 text-sm font-semibold text-cricket-green">
                {editingPlayer?.name}
              </div>
            )}
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="matches">Matches</Label>
                <Input
                  id="matches"
                  data-ocid="player.input"
                  type="number"
                  min={0}
                  placeholder="0"
                  value={form.matchesPlayed}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, matchesPlayed: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="runs">Runs</Label>
                <Input
                  id="runs"
                  data-ocid="player.input"
                  type="number"
                  min={0}
                  placeholder="0"
                  value={form.totalRuns}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, totalRuns: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="wickets">Wickets</Label>
                <Input
                  id="wickets"
                  data-ocid="player.input"
                  type="number"
                  min={0}
                  placeholder="0"
                  value={form.totalWickets}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, totalWickets: e.target.value }))
                  }
                />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              data-ocid="player.cancel_button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              data-ocid="player.submit_button"
              onClick={handleFormSubmit}
              disabled={isPending}
              className="bg-cricket-gold text-foreground hover:bg-cricket-gold/80 border-0 font-semibold"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              {formMode === "add" ? "Add Player" : "Update Stats"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent
          data-ocid="player.dialog"
          className="max-w-sm w-[calc(100vw-2rem)] rounded-xl"
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Player?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <strong>{deleteTarget?.name}</strong> from the squad? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="player.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="player.confirm_button"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Clear All Confirmation */}
      <AlertDialog open={clearConfirmOpen} onOpenChange={setClearConfirmOpen}>
        <AlertDialogContent
          data-ocid="clear.dialog"
          className="max-w-sm w-[calc(100vw-2rem)] rounded-xl"
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Clear All Data?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete all player data. This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="clear.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="clear.confirm_button"
              onClick={handleClearAll}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {clearAll.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Clear All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
