### Mass Characters Plugin (Experimental)

With Unreal Engine 5.9, we introduce the Mass Characters plugin, which brings replicated character support to the Mass entity framework. A crowd of replicated characters can run at a scale that one Pawn per character does not reach.

Replication is driven by significance. For each client, the few most significant characters replicate as full Pawns, and the rest replicate as lightweight Mass entities drawn with instanced skeletal meshes.

The plugin includes:

- A Game Feature setup action

- Animation handling

- Level-of-detail and significance handling

- Debug tools

The plugin's console variables can be driven from scalability settings.
