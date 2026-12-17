### StateTree Completion and Transition Control

In UE 5.9, StateTree reports the completion status of each state and task at runtime, and a forced transition jumps directly to a state without evaluating its entry conditions.

The completion API also reports whether a given task counts toward its state completing, which makes the status readable rather than simply present. Global evaluators and tasks now keep their data across a root-to-root transition instead of restarting, so a tree that switches roots behaves predictably.
