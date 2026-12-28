// Wave 8 — C++ Async, Threading & Asset Streaming (10 classes)
// Note: FStreamableManager was already documented (Assets, Curves & Editor Utilities),
// so this wave documents FAsyncTask in its place alongside FStreamableHandle.
export const WAVE8_ASYNC_THREADING_STREAMING = [
  {
    name: 'FTask',
    category: 'C++ Async, Threading & Asset Streaming',
    categoryId: 'wave8-async-threading-streaming',
    accent: 'cyan',
    module: 'Core',
    buildCs: 'Core',
    include: 'Tasks/Task.h',
    kind: 'UE::Tasks task handle (TTask<void>)',
    inherits: ['UE::Tasks::TTask<ResultType>'],
    children: [],
    oneLiner: 'Handle to a unit of work launched on Unreal\'s task system with UE::Tasks::Launch, used to run code in parallel and wait for it.',
    overview: 'The Tasks System is Unreal\'s modern way to run work on worker threads. UE::Tasks::Launch(DebugName, Lambda) schedules a lambda on the task graph and returns a task handle. UE::Tasks::FTask is the handle for a task that returns nothing (it is an alias of UE::Tasks::TTask<void>). You can keep the handle, check IsCompleted(), wait with Wait(), or make later tasks depend on it as a prerequisite. Tasks are lighter than creating threads yourself, and the scheduler spreads them across worker threads. Note: the engine also has a low-level class named FTask in Async/Fundamental/Task.h; gameplay code should use the UE::Tasks API from Tasks/Task.h.',
    whenToUse: 'Use UE::Tasks::Launch for short or medium background jobs such as generating mesh data, processing voxel chunks, or parsing files, then bring results back to the game thread.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'UE::Tasks::Launch',
        signature: 'template<typename TaskBodyType> TTask<TInvokeResult_T<TaskBodyType>> UE::Tasks::Launch(const TCHAR* DebugName, TaskBodyType&& TaskBody, ETaskPriority Priority = ETaskPriority::Normal)',
        summary: 'Launches a task body asynchronously and returns a handle to it.',
        params: [
          ['DebugName (const TCHAR*)', 'Name shown in profilers and debuggers.'],
          ['TaskBody (TaskBodyType&&)', 'Lambda or callable to execute on a worker thread.'],
          ['Priority (ETaskPriority)', 'Scheduling priority.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Do not touch UObjects or spawn actors from a worker thread unless you know it is safe. Send results back with AsyncTask(ENamedThreads::GameThread, ...).',
        snippetTitle: 'Generate voxel mesh data on a worker thread',
        snippet: `#include "Tasks/Task.h"

UE::Tasks::FTask BuildTask = UE::Tasks::Launch(UE_SOURCE_LOCATION, [this]()
{
    // Runs on a worker thread: pure data only.
    TArray<FVector> Verts = BuildChunkVertices(ChunkCoord);
    AsyncTask(ENamedThreads::GameThread, [this, Verts = MoveTemp(Verts)]()
    {
        UploadChunkMesh(Verts);
    });
});`,
      },
      {
        name: 'IsCompleted',
        signature: 'bool IsCompleted() const',
        summary: 'Returns true if the task has finished executing.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Polling every frame is fine; blocking the game thread with Wait() can cause hitches.',
        snippetTitle: 'Check whether background generation finished',
        snippet: `if (BuildTask.IsValid() && BuildTask.IsCompleted())
{
    OnChunkReady();
}`,
      },
      {
        name: 'Wait',
        signature: 'bool Wait(FTimespan Timeout = FTimespan::MaxValue())',
        summary: 'Blocks the calling thread until the task completes or the timeout expires.',
        params: [['Timeout (FTimespan)', 'Maximum time to wait.']],
        blueprint: 'C++ only',
        gotcha: 'Waiting on the game thread stalls the frame. Prefer continuations or checking IsCompleted().',
        snippetTitle: 'Wait for a task during shutdown',
        snippet: `if (BuildTask.IsValid())
{
    BuildTask.Wait();
}`,
      },
      {
        name: 'Launch with prerequisites',
        signature: 'template<typename TaskBodyType, typename PrerequisitesCollectionType> auto UE::Tasks::Launch(const TCHAR* DebugName, TaskBodyType&& TaskBody, PrerequisitesCollectionType&& Prerequisites)',
        summary: 'Launches a task that only starts after all prerequisite tasks have completed.',
        params: [['Prerequisites (PrerequisitesCollectionType&&)', 'A task or collection of tasks that must finish first.']],
        blueprint: 'C++ only',
        gotcha: 'Prerequisites express ordering without blocking any thread.',
        snippetTitle: 'Run a second task after the first finishes',
        snippet: `UE::Tasks::FTask LoadTask = UE::Tasks::Launch(UE_SOURCE_LOCATION, []() { LoadChunkData(); });
UE::Tasks::FTask MeshTask = UE::Tasks::Launch(UE_SOURCE_LOCATION, []() { BuildChunkMesh(); }, LoadTask);`,
      },
    ],
    related: ['FAsyncTask', 'FRunnable', 'FRunnableThread'],
  },
  {
    name: 'FRunnable',
    category: 'C++ Async, Threading & Asset Streaming',
    categoryId: 'wave8-async-threading-streaming',
    accent: 'cyan',
    module: 'Core',
    buildCs: 'Core',
    include: 'HAL/Runnable.h',
    kind: 'Abstract C++ thread worker interface',
    inherits: [],
    children: [],
    oneLiner: 'Interface for an object that runs on its own thread, with Init(), Run(), Stop(), and Exit() callbacks.',
    overview: 'FRunnable is the classic Unreal threading interface. You subclass it and implement Run(), which contains the thread\'s work loop. The thread calls Init() first, then Run(), then Exit() when Run() returns. Stop() is called from another thread to ask the runnable to finish, so your loop should check a flag. Pair it with FRunnableThread::Create() to actually start the thread.',
    whenToUse: 'Use FRunnable for long-lived dedicated threads, such as a network listener, a background simulation loop, or a file writer. For short jobs, UE::Tasks::Launch or Async() is simpler.',
    properties: [],
    lifecycle: [
      { name: 'Init()', desc: 'Called on the new thread before Run(); return false to abort.' },
      { name: 'Run()', desc: 'The thread body; usually loops until asked to stop. Returns an exit code.' },
      { name: 'Stop()', desc: 'Called from another thread to request that Run() finish soon.' },
      { name: 'Exit()', desc: 'Called on the thread after Run() returns, for cleanup.' },
    ],
    functions: [
      {
        name: 'Run',
        signature: 'virtual uint32 Run() = 0',
        summary: 'Override with the work the thread performs. Return an exit code when done.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'A loop without sleep or waiting burns a full CPU core. Use FPlatformProcess::Sleep() or an event.',
        snippetTitle: 'A worker loop that processes queued jobs',
        snippet: `#include "HAL/Runnable.h"

class FJobWorker : public FRunnable
{
public:
    virtual uint32 Run() override
    {
        while (!bStopRequested)
        {
            ProcessNextJob();
            FPlatformProcess::Sleep(0.01f);
        }
        return 0;
    }

    virtual void Stop() override { bStopRequested = true; }

private:
    FThreadSafeBool bStopRequested = false;
};`,
      },
      {
        name: 'Stop',
        signature: 'virtual void Stop()',
        summary: 'Asks the runnable to stop. Called from a different thread than Run().',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Stop() does not kill the thread; Run() must notice the request and return.',
        snippetTitle: 'Request a clean shutdown',
        snippet: `virtual void Stop() override
{
    bStopRequested = true;
}`,
      },
      {
        name: 'Init',
        signature: 'virtual bool Init()',
        summary: 'Called once on the thread before Run(). Return false to stop the thread from running.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Initialize thread-local resources here rather than in the constructor.',
        snippetTitle: 'Open a resource on the worker thread',
        snippet: `virtual bool Init() override
{
    return OpenLogFile();
}`,
      },
    ],
    related: ['FRunnableThread', 'FTask', 'FCriticalSection'],
  },
  {
    name: 'FRunnableThread',
    category: 'C++ Async, Threading & Asset Streaming',
    categoryId: 'wave8-async-threading-streaming',
    accent: 'cyan',
    module: 'Core',
    buildCs: 'Core',
    include: 'HAL/RunnableThread.h',
    kind: 'Platform thread wrapper',
    inherits: [],
    children: [],
    oneLiner: 'Operating-system thread that executes an FRunnable, created with FRunnableThread::Create().',
    overview: 'FRunnableThread represents a real thread. FRunnableThread::Create(Runnable, Name) starts a new thread that calls the runnable\'s Init(), Run(), and Exit(). You keep the returned pointer, and when finished you call Kill() (which calls Stop() and waits) or WaitForCompletion(), then delete the thread object. You also delete the runnable yourself.',
    whenToUse: 'Create an FRunnableThread when you need a dedicated thread for an FRunnable.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'Create',
        signature: 'static FRunnableThread* Create(FRunnable* InRunnable, const TCHAR* ThreadName, uint32 InStackSize = 0, EThreadPriority InThreadPri = TPri_Normal, uint64 InThreadAffinityMask = FPlatformAffinity::GetNoAffinityMask(), EThreadCreateFlags InCreateFlags = EThreadCreateFlags::None)',
        summary: 'Creates and starts a thread that runs the given FRunnable.',
        params: [
          ['InRunnable (FRunnable*)', 'The runnable object to execute.'],
          ['ThreadName (const TCHAR*)', 'Name shown in debuggers and profilers.'],
          ['InThreadPri (EThreadPriority)', 'Thread priority.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Returns nullptr if the platform cannot create the thread (some platforms do not support multithreading).',
        snippetTitle: 'Start a background worker thread',
        snippet: `#include "HAL/RunnableThread.h"

FJobWorker* Worker = new FJobWorker();
FRunnableThread* Thread = FRunnableThread::Create(Worker, TEXT("JobWorker"), 0, TPri_BelowNormal);`,
      },
      {
        name: 'Kill',
        signature: 'virtual void Kill(bool bShouldWait = true)',
        summary: 'Calls Stop() on the runnable and optionally waits for the thread to finish.',
        params: [['bShouldWait (bool)', 'Wait until the thread exits (default true).']],
        blueprint: 'C++ only',
        gotcha: 'Kill(true) blocks until Run() returns. Make sure Run() can actually exit.',
        snippetTitle: 'Stop the worker during EndPlay',
        snippet: `if (Thread)
{
    Thread->Kill(true);
    delete Thread;
    Thread = nullptr;
}
delete Worker;
Worker = nullptr;`,
      },
      {
        name: 'WaitForCompletion',
        signature: 'virtual void WaitForCompletion()',
        summary: 'Blocks until the thread finishes.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Only waits; it does not request a stop. Call the runnable\'s Stop() first if needed.',
        snippetTitle: 'Wait for a thread that finishes on its own',
        snippet: `Thread->WaitForCompletion();`,
      },
    ],
    related: ['FRunnable', 'FTask', 'FScopeLock'],
  },
  {
    name: 'FCriticalSection',
    category: 'C++ Async, Threading & Asset Streaming',
    categoryId: 'wave8-async-threading-streaming',
    accent: 'cyan',
    module: 'Core',
    buildCs: 'Core',
    include: 'HAL/CriticalSection.h',
    kind: 'Mutex primitive',
    inherits: [],
    children: [],
    oneLiner: 'Mutual-exclusion lock that lets only one thread access shared data at a time.',
    overview: 'When two threads read and write the same TArray or variable, data can be corrupted. FCriticalSection is Unreal\'s mutex: Lock() waits until no other thread holds it, and Unlock() releases it. Most code uses FScopeLock, which locks in its constructor and unlocks automatically when it goes out of scope.',
    whenToUse: 'Protect shared data that is accessed from both the game thread and worker threads, such as a job queue filled by gameplay and drained by a worker.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'Lock',
        signature: 'void Lock()',
        summary: 'Acquires the critical section, blocking until it is available.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Every Lock() needs a matching Unlock(). Prefer FScopeLock to avoid forgetting.',
        snippetTitle: 'Manually lock around shared data',
        snippet: `#include "HAL/CriticalSection.h"

QueueLock.Lock();
PendingJobs.Add(NewJob);
QueueLock.Unlock();`,
      },
      {
        name: 'Unlock',
        signature: 'void Unlock()',
        summary: 'Releases the critical section so another thread can acquire it.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Unlocking from a thread that does not own the lock is undefined behavior.',
        snippetTitle: 'Release after updating shared state',
        snippet: `SharedStateLock.Unlock();`,
      },
      {
        name: 'TryLock',
        signature: 'bool TryLock()',
        summary: 'Tries to acquire the lock without blocking and returns false if another thread holds it.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'If TryLock() succeeds, you must still call Unlock().',
        snippetTitle: 'Skip work if the queue is busy',
        snippet: `if (QueueLock.TryLock())
{
    DrainSomeJobs();
    QueueLock.Unlock();
}`,
      },
    ],
    related: ['FScopeLock', 'FRunnable', 'FRunnableThread'],
  },
  {
    name: 'FScopeLock',
    category: 'C++ Async, Threading & Asset Streaming',
    categoryId: 'wave8-async-threading-streaming',
    accent: 'cyan',
    module: 'Core',
    buildCs: 'Core',
    include: 'Misc/ScopeLock.h',
    kind: 'RAII lock guard',
    inherits: ['TScopeLock<FCriticalSection>'],
    children: [],
    oneLiner: 'RAII helper that locks an FCriticalSection while in scope and unlocks it automatically on exit.',
    overview: 'FScopeLock is the safe way to use FCriticalSection. Create an FScopeLock on the stack, passing a pointer to the critical section. It locks immediately, and when the scope ends (normal return, break, or early return) its destructor unlocks. This prevents forgotten unlocks.',
    whenToUse: 'Use FScopeLock around any code that reads or writes data shared between threads.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'FScopeLock (constructor)',
        signature: 'FScopeLock(FCriticalSection* InSyncObject)',
        summary: 'Locks the given critical section until the FScopeLock is destroyed.',
        params: [['InSyncObject (FCriticalSection*)', 'The critical section to lock.']],
        blueprint: 'C++ only',
        gotcha: 'Keep the locked region short. Do not call slow or blocking code while holding a lock.',
        snippetTitle: 'Safely pop a job from a shared queue',
        snippet: `#include "Misc/ScopeLock.h"

bool PopJob(FJob& OutJob)
{
    FScopeLock Lock(&QueueLock);
    if (PendingJobs.Num() == 0) return false;
    OutJob = PendingJobs[0];
    PendingJobs.RemoveAt(0);
    return true;
}`,
      },
      {
        name: 'UE::TScopeLock (generic)',
        signature: 'template<typename MutexType> class TScopeLock',
        summary: 'FScopeLock is a typedef of TScopeLock for FCriticalSection; TScopeLock also works with FRWLock in newer engine versions.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Never lock the same non-recursive critical section twice on the same thread; it deadlocks.',
        snippetTitle: 'Guard a shared counter',
        snippet: `{
    FScopeLock Lock(&CounterLock);
    ++CompletedChunks;
}`,
      },
    ],
    related: ['FCriticalSection', 'FRunnable', 'FTask'],
  },
  {
    name: 'FAsyncTask',
    category: 'C++ Async, Threading & Asset Streaming',
    categoryId: 'wave8-async-threading-streaming',
    accent: 'cyan',
    module: 'Core',
    buildCs: 'Core',
    include: 'Async/AsyncWork.h',
    kind: 'Queued thread-pool task template',
    inherits: ['FAsyncTaskBase', 'FInheritedContextBase'],
    children: [],
    oneLiner: 'Template that runs a custom task object on the global thread pool, with completion checks and optional game-thread completion.',
    overview: 'FAsyncTask<TTask> wraps a task class that implements DoWork(), GetStatId(), and optionally CanAbandon() and Abandon(). StartBackgroundTask() queues it on a thread pool, IsDone() checks completion, and EnsureCompletion() waits. FAutoDeleteAsyncTask deletes itself when finished. It is the older queued-work API; new code often prefers UE::Tasks.',
    whenToUse: 'Use FAsyncTask when you have an existing task class or need explicit control over a queued background job that you poll for completion.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'StartBackgroundTask',
        signature: 'void StartBackgroundTask(FQueuedThreadPool* InQueuedPool = GThreadPool, EQueuedWorkPriority InPriority = EQueuedWorkPriority::Normal, EQueuedWorkFlags InFlags = EQueuedWorkFlags::None, int32 InNumThreadsToIgnore = 0)',
        summary: 'Queues the task to run on a thread pool.',
        params: [
          ['InQueuedPool (FQueuedThreadPool*)', 'Thread pool to use (default global pool).'],
          ['InPriority (EQueuedWorkPriority)', 'Priority within the pool.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Do not start the same FAsyncTask again until it is done.',
        snippetTitle: 'Run a compression task in the background',
        snippet: `#include "Async/AsyncWork.h"

class FCompressSaveTask : public FNonAbandonableTask
{
public:
    TArray<uint8> Input;
    TArray<uint8> Output;
    void DoWork() { CompressBytes(Input, Output); }
    FORCEINLINE TStatId GetStatId() const { RETURN_QUICK_DECLARE_CYCLE_STAT(FCompressSaveTask, STATGROUP_ThreadPoolAsyncTasks); }
};

FAsyncTask<FCompressSaveTask>* Task = new FAsyncTask<FCompressSaveTask>();
Task->GetTask().Input = SaveBytes;
Task->StartBackgroundTask();`,
      },
      {
        name: 'IsDone',
        signature: 'bool IsDone() const',
        summary: 'Returns true when the task has finished.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Poll from Tick instead of blocking the game thread.',
        snippetTitle: 'Collect results when compression finishes',
        snippet: `if (Task && Task->IsDone())
{
    WriteSaveFile(Task->GetTask().Output);
    delete Task;
    Task = nullptr;
}`,
      },
      {
        name: 'EnsureCompletion',
        signature: 'void EnsureCompletion(bool bDoWorkOnThisThreadIfNotStarted = true, bool bIsLatencySensitive = false)',
        summary: 'Waits until the task is complete, optionally executing it on the current thread if it has not started.',
        params: [['bDoWorkOnThisThreadIfNotStarted (bool)', 'Run the task immediately on this thread if it is still queued.']],
        blueprint: 'C++ only',
        gotcha: 'Call this before destroying an FAsyncTask that might still be running.',
        snippetTitle: 'Finish pending work before shutdown',
        snippet: `if (Task)
{
    Task->EnsureCompletion();
    delete Task;
    Task = nullptr;
}`,
      },
    ],
    related: ['FTask', 'FRunnable', 'FStreamableHandle'],
  },
  {
    name: 'FStreamableHandle',
    category: 'C++ Async, Threading & Asset Streaming',
    categoryId: 'wave8-async-threading-streaming',
    accent: 'cyan',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Engine/StreamableManager.h',
    kind: 'Shared reference-counted async load handle',
    inherits: ['TSharedFromThis<FStreamableHandle>'],
    children: [],
    oneLiner: 'Handle returned by async asset loads that tracks progress, fires completion delegates, and keeps loaded assets alive.',
    overview: 'When FStreamableManager::RequestAsyncLoad() loads soft references in the background, it returns a TSharedPtr<FStreamableHandle>. The handle lets you bind a completion delegate, check progress, cancel the load, and get the loaded assets. While an active handle is kept alive, the assets it loaded stay referenced and are not garbage collected.',
    whenToUse: 'Keep an FStreamableHandle for every async load whose assets you need to use later, such as preloading weapons, levels, or UI textures.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'BindCompleteDelegate',
        signature: 'bool BindCompleteDelegate(FStreamableDelegate NewDelegate)',
        summary: 'Sets a delegate called when the load completes. If already complete, it is executed immediately.',
        params: [['NewDelegate (FStreamableDelegate)', 'Delegate to execute on completion.']],
        blueprint: 'C++ only',
        gotcha: 'Bind the delegate right after requesting the load; the load may finish very quickly.',
        snippetTitle: 'Load a weapon mesh asynchronously and equip it when ready',
        snippet: `#include "Engine/StreamableManager.h"
#include "Engine/AssetManager.h"

WeaponHandle = UAssetManager::GetStreamableManager().RequestAsyncLoad(WeaponMeshPath);
WeaponHandle->BindCompleteDelegate(FStreamableDelegate::CreateUObject(this, &AHeroCharacter::OnWeaponLoaded));`,
      },
      {
        name: 'HasLoadCompleted',
        signature: 'bool HasLoadCompleted() const',
        summary: 'Returns true if the requested assets have finished loading.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'A completed load can still have failed or been canceled; check WasCanceled() or HasError() if that matters.',
        snippetTitle: 'Show a loading spinner until assets are ready',
        snippet: `const bool bReady = WeaponHandle.IsValid() && WeaponHandle->HasLoadCompleted();
LoadingSpinner->SetVisibility(bReady ? ESlateVisibility::Collapsed : ESlateVisibility::Visible);`,
      },
      {
        name: 'GetLoadedAsset',
        signature: 'UObject* GetLoadedAsset() const',
        summary: 'Returns the first loaded asset, or nullptr if not loaded.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Cast the result to the expected asset type.',
        snippetTitle: 'Use the loaded mesh',
        snippet: `void AHeroCharacter::OnWeaponLoaded()
{
    if (UStaticMesh* Mesh = Cast<UStaticMesh>(WeaponHandle->GetLoadedAsset()))
    {
        WeaponMeshComp->SetStaticMesh(Mesh);
    }
}`,
      },
      {
        name: 'ReleaseHandle',
        signature: 'void ReleaseHandle()',
        summary: 'Releases the handle\'s reference on its loaded assets so they can be unloaded.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'After release, assets may be garbage collected unless something else references them.',
        snippetTitle: 'Release preloaded assets when leaving an area',
        snippet: `if (AreaHandle.IsValid())
{
    AreaHandle->ReleaseHandle();
    AreaHandle.Reset();
}`,
      },
    ],
    related: ['FStreamableManager', 'UAssetManager', 'TSoftObjectPtr'],
  },
  {
    name: 'FGCObject',
    category: 'C++ Async, Threading & Asset Streaming',
    categoryId: 'wave8-async-threading-streaming',
    accent: 'cyan',
    module: 'CoreUObject',
    buildCs: 'CoreUObject',
    include: 'UObject/GCObject.h',
    kind: 'Garbage collection reference interface',
    inherits: [],
    children: ['TStrongObjectPtr'],
    oneLiner: 'Interface for non-UObject C++ classes that hold UObject pointers and must keep them from being garbage collected.',
    overview: 'Garbage collection only sees references stored in UPROPERTY fields of UObjects. If a plain C++ class (such as a Slate widget, a manager singleton, or a render proxy owner) stores a UObject pointer, GC does not know about it and may delete the object. FGCObject lets such a class report its references in AddReferencedObjects(), so GC keeps them alive.',
    whenToUse: 'Inherit from FGCObject in non-UObject classes that own or cache UObjects. In many cases TStrongObjectPtr<T> is a simpler alternative.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'AddReferencedObjects',
        signature: 'virtual void AddReferencedObjects(FReferenceCollector& Collector) = 0',
        summary: 'Override to report every UObject pointer this object needs to keep alive.',
        params: [['Collector (FReferenceCollector&)', 'Collector used to register references.']],
        blueprint: 'C++ only',
        gotcha: 'Use Collector.AddReferencedObject(Pointer) so GC can null or track the reference correctly.',
        snippetTitle: 'Keep a cached material alive from a plain C++ class',
        snippet: `#include "UObject/GCObject.h"

class FMaterialCache : public FGCObject
{
public:
    TObjectPtr<UMaterialInterface> CachedMaterial = nullptr;

    virtual void AddReferencedObjects(FReferenceCollector& Collector) override
    {
        Collector.AddReferencedObject(CachedMaterial);
    }

    virtual FString GetReferencerName() const override
    {
        return TEXT("FMaterialCache");
    }
};`,
      },
      {
        name: 'GetReferencerName',
        signature: 'virtual FString GetReferencerName() const',
        summary: 'Returns a name used in GC debug output and leak reports.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'A descriptive name makes GC reference chain logs easier to read.',
        snippetTitle: 'Name the referencer',
        snippet: `virtual FString GetReferencerName() const override { return TEXT("FVoxelPreviewScene"); }`,
      },
    ],
    related: ['UObject', 'TScriptInterface', 'FInstancedStruct'],
  },
  {
    name: 'TScriptInterface',
    category: 'C++ Async, Threading & Asset Streaming',
    categoryId: 'wave8-async-threading-streaming',
    accent: 'cyan',
    module: 'CoreUObject',
    buildCs: 'CoreUObject',
    include: 'UObject/ScriptInterface.h',
    kind: 'Template wrapper for UInterface references',
    inherits: ['FScriptInterface'],
    children: [],
    oneLiner: 'Stores both a UObject pointer and its interface pointer, so interface references can be UPROPERTY fields and work with Blueprint implementers.',
    overview: 'A raw IMyInterface* cannot be stored in a UPROPERTY, and the garbage collector would not see it. TScriptInterface<IMyInterface> stores the UObject and the interface pointer together. It can be a UPROPERTY, shows an object picker filtered by the interface in the editor, and works when the interface is implemented only in Blueprints (call through IMyInterface::Execute_Function).',
    whenToUse: 'Use TScriptInterface<IMyInterface> for UPROPERTY references to objects that implement an interface, especially when Blueprints may implement it.',
    properties: [
      { name: 'ObjectPointer', type: 'TObjectPtr<UObject>', desc: 'The UObject that implements the interface.' },
      { name: 'InterfacePointer', type: 'T*', desc: 'Pointer to the interface implementation on that object.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetObject',
        signature: 'void SetObject(UObject* InObject)',
        summary: 'Sets the underlying object and resolves the interface pointer.',
        params: [['InObject (UObject*)', 'Object that implements the interface.']],
        blueprint: 'C++ only',
        gotcha: 'If the object does not implement the native interface but implements it in Blueprint, GetInterface() may be null; use Execute_ calls.',
        snippetTitle: 'Store an interactable target',
        snippet: `#include "UObject/ScriptInterface.h"

UPROPERTY(EditAnywhere, BlueprintReadWrite)
TScriptInterface<IInteractable> CurrentTarget;

void AHeroCharacter::SetTarget(AActor* NewTarget)
{
    CurrentTarget.SetObject(NewTarget);
    CurrentTarget.SetInterface(Cast<IInteractable>(NewTarget));
}`,
      },
      {
        name: 'GetObject',
        signature: 'UObject* GetObject() const',
        summary: 'Returns the UObject that implements the interface.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Cast to AActor or your class when needed.',
        snippetTitle: 'Get the target actor',
        snippet: `if (AActor* TargetActor = Cast<AActor>(CurrentTarget.GetObject()))
{
    DrawOutline(TargetActor);
}`,
      },
      {
        name: 'GetInterface',
        signature: 'T* GetInterface() const',
        summary: 'Returns the native interface pointer, or nullptr if the object implements the interface only in Blueprints.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'For Blueprint implementations, call IInteractable::Execute_Interact(CurrentTarget.GetObject()) instead.',
        snippetTitle: 'Interact with either native or Blueprint implementers',
        snippet: `if (UObject* Obj = CurrentTarget.GetObject())
{
    IInteractable::Execute_Interact(Obj, this);
}`,
      },
    ],
    related: ['UInterface', 'UObject', 'FGCObject'],
  },
  {
    name: 'FInstancedStruct',
    category: 'C++ Async, Threading & Asset Streaming',
    categoryId: 'wave8-async-threading-streaming',
    accent: 'cyan',
    module: 'CoreUObject',
    buildCs: 'CoreUObject',
    include: 'StructUtils/InstancedStruct.h',
    kind: 'USTRUCT container for polymorphic struct data',
    inherits: [],
    children: [],
    oneLiner: 'Holds one struct value of any USTRUCT type chosen at runtime, like an instanced UObject property but for structs.',
    overview: 'FInstancedStruct stores a struct type (UScriptStruct) plus a copy of that struct\'s data. It lets a single property or array hold different struct types, for example different event payloads, ability parameters, or StateTree data. In UE 5.5 the StructUtils plugin types moved into the CoreUObject module, so in UE 5.9 FInstancedStruct lives in CoreUObject and you include "StructUtils/InstancedStruct.h" without adding a StructUtils module to Build.cs. It is Blueprint-visible (BlueprintType) and supports serialization and replication.',
    whenToUse: 'Use FInstancedStruct when you need polymorphic data without UObject allocation: gameplay event payloads, data-driven configuration rows, or custom StateTree/Mass data.',
    properties: [
      { name: 'ScriptStruct', type: 'TObjectPtr<const UScriptStruct>', desc: 'The type of struct currently stored.' },
      { name: 'StructMemory', type: 'uint8*', desc: 'Memory holding the stored struct value.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'InitializeAs',
        signature: 'template<typename T, typename... TArgs> T& InitializeAs(TArgs&&... InArgs)',
        summary: 'Sets the stored type to T and constructs it with the given arguments.',
        params: [['InArgs (TArgs&&...)', 'Arguments forwarded to T\'s constructor.']],
        blueprint: 'C++ only (Blueprint: Make Instanced Struct)',
        gotcha: 'T must be a USTRUCT.',
        snippetTitle: 'Store a damage payload in an instanced struct',
        snippet: `#include "StructUtils/InstancedStruct.h"

USTRUCT(BlueprintType)
struct FDamagePayload
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    float Amount = 0.f;
};

FInstancedStruct Payload;
Payload.InitializeAs<FDamagePayload>();
Payload.GetMutable<FDamagePayload>().Amount = 25.f;`,
      },
      {
        name: 'GetPtr',
        signature: 'template<typename T> const T* GetPtr() const',
        summary: 'Returns a pointer to the stored struct if it is of type T (or derived), otherwise nullptr.',
        params: [],
        blueprint: 'C++ only (Blueprint: Get Instanced Struct Value)',
        gotcha: 'Always check for nullptr before dereferencing.',
        snippetTitle: 'Read a payload only if it is the expected type',
        snippet: `if (const FDamagePayload* Damage = Payload.GetPtr<FDamagePayload>())
{
    ApplyDamage(Damage->Amount);
}`,
      },
      {
        name: 'GetScriptStruct',
        signature: 'const UScriptStruct* GetScriptStruct() const',
        summary: 'Returns the type of the stored struct, or nullptr if empty.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Compare against T::StaticStruct() to branch on payload type.',
        snippetTitle: 'Branch on the payload type',
        snippet: `if (Payload.GetScriptStruct() == FDamagePayload::StaticStruct())
{
    HandleDamage(Payload.Get<FDamagePayload>());
}`,
      },
      {
        name: 'Make',
        signature: 'template<typename T> static FInstancedStruct Make(const T& Struct)',
        summary: 'Creates a new FInstancedStruct containing a copy of the given struct.',
        params: [['Struct (const T&)', 'Struct value to copy in.']],
        blueprint: 'Make Instanced Struct',
        gotcha: 'Make copies the value; later changes to the original are not reflected.',
        snippetTitle: 'Create a payload in one line',
        snippet: `FDamagePayload Hit;
Hit.Amount = 10.f;
FInstancedStruct Payload = FInstancedStruct::Make(Hit);`,
      },
    ],
    related: ['UStruct', 'TScriptInterface', 'UStateTreeComponent'],
  },
];
