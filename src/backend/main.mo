import Text "mo:core/Text";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";

actor {
  type Player = {
    id : Nat;
    name : Text;
    matchesPlayed : Nat;
    totalRuns : Nat;
    totalWickets : Nat;
  };

  module Player {
    public func compareByPerformanceScore(player1 : Player, player2 : Player) : Order.Order {
      let score1 = player1.totalRuns + player1.totalWickets * 20;
      let score2 = player2.totalRuns + player2.totalWickets * 20;
      Nat.compare(score2, score1); // Descending order
    };
  };

  let players = Map.empty<Nat, Player>();
  var nextId = 0;

  func getPlayerInternal(id : Nat) : Player {
    switch (players.get(id)) {
      case (null) { Runtime.trap("Player does not exist") };
      case (?player) { player };
    };
  };

  public shared ({ caller }) func addPlayer(name : Text, matchesPlayed : Nat, totalRuns : Nat, totalWickets : Nat) : async Player {
    let id = nextId;
    let newPlayer : Player = {
      id;
      name;
      matchesPlayed;
      totalRuns;
      totalWickets;
    };
    players.add(id, newPlayer);
    nextId += 1;
    newPlayer;
  };

  public shared ({ caller }) func updatePlayer(id : Nat, matchesPlayed : Nat, totalRuns : Nat, totalWickets : Nat) : async ?Player {
    switch (players.get(id)) {
      case (null) { null };
      case (?player) {
        let updatedPlayer : Player = {
          player with
          matchesPlayed;
          totalRuns;
          totalWickets;
        };
        players.add(id, updatedPlayer);
        ?updatedPlayer;
      };
    };
  };

  public shared ({ caller }) func deletePlayer(id : Nat) : async Bool {
    if (not players.containsKey(id)) { return false };
    players.remove(id);
    true;
  };

  public shared ({ caller }) func clearAllPlayers() : async () {
    players.clear();
    nextId := 0;
  };

  public query ({ caller }) func getPlayers() : async [Player] {
    players.values().toArray().sort(Player.compareByPerformanceScore);
  };
};
