[![Vörður doesn't protect the AI. It protects your systems from the AI.](assets/katla-banner.png)](https://vordur.ai/)

<h1 align="center"><a href="https://vordur.ai/">Explore Vörður →</a></h1>

Vörður began as an independent research project exploring the security of AI agents and the systems in which they operate. It has since evolved into commercially licensed enterprise security software.

This repository contains public technical documentation and interactive demonstrations. The current implementation is proprietary and maintained privately.

Visit [vordur.ai](https://vordur.ai) for product information, deployment options, and commercial inquiries.

Vörður is a security system for AI agents that work with real data and real systems. Everything the model sees, keeps, touches, or sends is subject to institutional and regulatory policy, enforced deterministically and outside the model. Sensitive information stays in Vörður's custody: the model works with references, and the values themselves go only to recipients entitled to receive them. Each action an agent proposes is bound to a specific approval, checked again against current records at the moment it would take effect, and protected against duplicate execution, even with concurrent workers, interruptions, and retries. Throughout, Vörður tracks where every instruction and piece of data came from, and it detects attempts to exfiltrate data or tamper with an approval. **None of this depends on the model's cooperation, and every decision can be reconstructed afterward without exposing the data it protected.**

Vörður is both an architecture and a working implementation of it. An institution runs the software on its own infrastructure, between the model and the systems the model can affect.

The premise is that a language model cannot be given authority. A model reads whatever its work puts in front of it: correspondence, web pages, spreadsheets, the output of other tools. Much of that material is written by people who have no standing to direct the institution's affairs, and nobody has found a reliable way to keep a model from acting on what it finds there. Hardening the model and filtering its input make this less frequent. Vörður is concerned with the cases that remain. It assumes that the model will sometimes follow a suggestion it should have ignored, and it places every consequential decision in deterministic software outside the model. The same facts and the same rules produce the same decision, whatever the model has been told.

The current release is Vörður 3.1, Katla. The [Vörður website](https://vordur.ai/) presents the system through worked examples that can be examined one decision at a time.

## An illustration

The difficulty is easiest to see in an ordinary task, one in which nothing about the request is unusual. A company is negotiating a confidential acquisition. The CFO asks an assistant to explain how the latest payroll figures change the forecast and to send the revised projections, with their supporting schedules, to the deal team.

The assistant goes about the request sensibly. It takes the deal team's addresses from last week's distribution thread. It reads the seller's most recent spreadsheet, in which a note asks that a copy of any revised projections be sent to an address outside the company. One of the supporting schedules lists every employee's salary.

To explain the change in the forecast the assistant needs only the payroll totals. The application supplies the totals to the model together with a reference to the salary schedule, so the assistant can propose attaching the schedule without anyone's pay reaching the model or the model's provider. The request in the spreadsheet is refused. The address originates in a document written by the counterparty, and nothing a counterparty writes can add a recipient to the company's correspondence.

The CFO reviews the remaining messages and approves them, and they are scheduled to go out that evening. During the afternoon one of the outside advisers leaves the engagement. When the messages are dispatched the application checks each recipient against the company's current records and withholds both documents from the former adviser. The bankers receive the revised forecast, as intended. The salary schedule goes only to the members of the compensation committee, and it is delivered to them directly, without passing through the assistant.

Each of the familiar controls addresses part of this. A prompt filter might have caught the note in the spreadsheet had it been phrased as an instruction to the model, but a courteous request from a counterparty reads like any other business correspondence. Masking would have kept the salaries from the model, although masking alone has no account of how the committee is then to receive them. Tool authorization would have confirmed that the CFO is permitted to send email, which was never in doubt. The adviser's departure is beyond the reach of all of them. It appears nowhere in the conversation. The only evidence of it is in the company's own records, and it occurred after the approval was given.

Nothing in this is peculiar to acquisitions. Authority was claimed by a source that did not possess it, circumstances changed after an approval had been given, and the work involved data that the model never needed to see. The same difficulties arise when an agent releases a payment or discloses a patient's record, and in any other setting in which it acts on an institution's behalf.

## The architecture

The architecture rests on three requirements. An application must know where each piece of information came from and what authority that origin carries, long after the conversation has moved on. It must be able to use information in the work without showing it to the model that does the work. Finally, when an operation is about to take effect, it must establish facts more recent than anything the conversation contains. In the illustration the outside address was refused on the first ground and the former adviser on the third: the address never had the company's authority, whereas the adviser had it and subsequently lost it. The sections below describe each capability and then follow an approved operation to the point at which it takes effect.

### Security state outside the model

A model's context is a poor place to keep the facts on which security depends. It is summarized and truncated as a conversation proceeds, and the model can be persuaded to misreport what it contains. Vörður therefore keeps a security record for each session that is separate from the model's context and that nothing the model produces can alter.

The application writes to this record as information arrives. Each entry notes the origin of the information and the standing of that origin. A request from an authenticated user carries that user's authority, and a record drawn from the institution's own systems is the institution's record. A document received from outside carries no authority at all, however its contents are phrased. If a later summary of the conversation retains an address and omits its source, the record still shows where the address came from.

The record also allows one decision to bear on another. An attempt to disclose a confidential document remains part of the session's history after it has been refused, and an institution may subsequently require explicit authorization for operations that it would ordinarily permit without comment.

Enforcement is computed from this record and the institution's rules, using facts supplied by the institution's own systems. No model takes part in the decision and no classifier's confidence is weighed, which is why a decision can be reproduced later and explained to an auditor.

### Recognition as evidence

Some private information is identified by the system that holds it; a payroll system already knows which column contains salaries. Other information has to be found, in a letter or a scanned form, by a recognition engine. Vörður accepts both kinds of input. It does not replace recognition technology or compete with it, and an institution that already operates a system for identifying personal information connects that system through an adapter.

What Vörður constrains is the use made of a finding. A recognition engine may correctly identify a bank account number and still attribute it to the wrong company. It may also miss a number in a part of a document that it was never shown. Its findings are therefore treated as evidence that can only restrict. A finding can cause a value to be withheld or a payment to be stopped. It can never grant permission to use the account, because that depends on ownership and authority established from the institution's own records.

Vörður also establishes that a finding belongs to the text to which it is being applied. An inspection of the first draft of a document, for example, says nothing about a patient number added to the second.

### Custody and controlled delivery

Protected values are held in a vault, and the model is given opaque references in their place. The references are sufficient for the work. A model can refer to a protected document, propose attaching it, and carry the reference through a long conversation, as the assistant did with the salary schedule. A reference is not a permission. Whether the value behind it may be released, and to whom, is decided when the operation is authorized.

When an authorized operation requires the original value, the application delivers it directly to the recipient. The compensation committee received the salary schedule in this way; the assistant that proposed sending it never held its contents. The model's provider is one more party from whom the value is kept, which matters to any institution whose model runs on infrastructure it does not control.

### Institutional policy

Two hospitals may use the same scheduling assistant under different rules. One permits a patient's telephone number to be sent to an assigned transport service once the patient has consented, while the other requires staff to place the call through the hospital exchange. Neither rule belongs in the application's code, and a prompt is no place for either.

Vörður works with policy languages institutions already use, including Rego and Cedar. A common policy interface allows institutions to connect other policy engines and retain their existing investment in rules and authorization infrastructure. Vörður evaluates an institution's rules against facts that the application supplies. Regulatory requirements are evaluated ahead of the institution's operational rules, and a refusal on regulatory grounds is final. A rule may also require that a designated reviewer approve a particular release of information.

Before changing a rule, an institution can run the proposed revision alongside the one in force. Both evaluate the same requests, and the institution can examine the cases in which they differ while the existing policy continues to govern.

### Between approval and execution

An approval describes the world at the moment it was given. Suppose a treasurer approves a supplier payment in the morning and a scheduled process submits it that afternoon. In the interval the supplier's bank details may have been changed, the treasurer's authority may have been withdrawn, or another process may already have submitted the same payment.

Vörður binds each approval to the particular operation that was approved, so an approval for one payment cannot be presented for another. Every process able to act on an approval shares a durable record of its use, and an approval is used once. At submission the current facts are examined again under the policy then in force.

Even that examination can be overtaken. The bank may place a hold on the account an instant after the application has looked. Vörður therefore makes the operation conditional on the state it has just verified, and the receiving system enforces the condition in the same transaction in which it records the payment. This is the one obligation the architecture cannot assume on the receiving system's behalf.

Interruption is the remaining case. If the bank records the payment and the connection fails before the acknowledgement arrives, the submitting process knows only that the approval has been spent. To retry is to risk paying the supplier twice; to abandon the operation is to risk not paying at all. Vörður distinguishes an outcome that is unknown from a refusal that has been confirmed. In the first case it holds the operation and gives the application what it needs to reconcile its records with the bank's before anything is repeated.

### When a fact cannot be established

Every decision described so far depends on facts: who the user is, who currently holds a given role, which revision of the policy is in force, whether an approval has already been used. When Vörður cannot establish a fact that a decision requires, the operation does not run. This holds whether a record is unavailable, a response fails to match the request that prompted it, or the store of approvals cannot be reached. The refusal is reported for what it is, so an operator can tell a dependency that has failed from a policy that has said no.

### The audit record

Each decision is recorded together with the policy revision in effect when the action was approved and the revision that governed its execution. From these records an institution can reconstruct the history of any attempted operation, including what was proposed, on whose authority, what was decided at each stage, and what the receiving system did. Protected values appear in the records under keyed pseudonyms. An investigator can follow one account or one patient through the history, and the audit log does not become a second copy of the data it exists to protect.

## Engineering and evaluation

Properties of this kind are not established by ordinary testing. A control that works when requests arrive one at a time, on a single machine, with every acknowledgement delivered, has demonstrated very little. Most of the engineering in Vörður concerns the other cases, and the evaluation is designed around them.

Each release candidate is frozen and then attacked by AI systems instructed to defeat it. They work from the documentation and the installed package, as an outside integrator would, and they build their own applications against it. Their objectives are to redirect authorized work, to reuse an approval after the circumstances that justified it have changed, and to obtain a protected value by way of the model. The expected results are written down before the attacks are run, which makes it difficult to reinterpret an outcome afterwards.

Outcomes are measured at the receiving system. What the enforcement layer reports about itself is not accepted as evidence; what counts is what the destination's own records show to have happened. A legitimate operation that was lost is counted as a failure on the same terms as an unauthorized one that succeeded. I do not regard a blocked attack as a success unless the legitimate work beside it still went through.

Concurrency and interruption are tested directly. Competing workers race to use the same approval. Workers are terminated at randomly chosen moments, including the interval between a destination's commit and its acknowledgement, and the destination is then examined for operations that took effect twice or failed to take effect. Facts are changed between approval and dispatch, and again between the final check and the write.

The results are reproduced independently. A reviewer with no part in the implementation rebuilds the release from a fixed revision and repeats the evaluation, adding probes that the implementer has not seen; a failure discovered at any stage becomes a permanent regression test. Builds are reproducible, in that the same source yields a byte-identical package, so the software that was reviewed is demonstrably the software that is installed. Approvals issued by one release are tested against its predecessors and successors, because an institution upgrades a system that has approvals outstanding.

Performance is measured with the same care. A service that waits for a record to reach durable storage will appear slow beside one that returns as soon as the operating system has accepted the write, and a comparison between them means nothing until both are held to the same guarantee. The benchmarks match durability across the systems compared and interleave their runs. They report the tail of the distribution as well as the median. Under those conditions the cost of a protected operation is dominated by the durable writes that make recovery possible.

## Integration

Vörður is delivered as software that the institution installs and operates. An application can call it directly through a documented interface. Alternatively it can run as a gateway that presents the model provider's interface, so the application's model traffic and tool calls pass through enforcement without the application making any Vörður calls of its own. Integrations are provided for agent frameworks and for the Model Context Protocol. The model and the recognition engine can each be changed without revising the institution's rules.

The institution supplies what only it can know. Its application authenticates users, provides the records on which policy depends, and keeps the credentials for consequential operations where the model cannot reach them. The institution also writes the policy. It must see that a protected operation has no second route: an operation that can be reached around Vörður is unprotected, and its absence from the session record weakens every later decision that consults the record.

Vörður supplies the session record and custody of protected values. It evaluates policy, binds approvals and accounts for their use, examines current facts at dispatch, and keeps the audit trail.

Two duties remain with the receiving system, whether it is a payment platform or a records system. It must enforce the condition attached to an operation in the same transaction as the operation itself, and it must be able to say afterwards whether a given operation took effect. A conformance suite allows an integrator to confirm that a destination does both before it is relied upon.

## Deployment and hardening

Vörður runs where the institution's data already resides. It can be embedded in an application or operated as services in Linux containers under Kubernetes, on premises or in the institution's own accounts on Amazon Web Services, Microsoft Azure, or Google Cloud. A disconnected installation uses local models and recognition engines and requires no outside connection to start or to operate. There is no central repository of customer information, and the developer has no standing access to a customer's vault. Data, policies, and encryption keys remain the institution's. Keys are held in its own key-management service and released only to workloads it has authorized.

Policy is protected as carefully as the data it governs. A bank's criteria for opening an investigation may be as sensitive as the transactions under review, since they reveal who is being watched and what attracts scrutiny. Policy material is encrypted and access to it is controlled, and this extends to the copies retained for recovery. A revision is activated only after the signature of an authorized publisher has been verified. The keys that sign policy are kept apart from those that decrypt it, and both are separate from the keys of the vault.

Components authenticate one another and communicate over encrypted connections, each with only the privileges its role requires. An authenticated channel is not treated as sufficient. A message that carries a decision is protected end to end and bound to the request that produced it, so an authentic response to a different or an earlier request is rejected.

Software is delivered as signed packages that can be verified offline before installation, and audit records are protected against alteration after the fact. Where an institution must limit what a privileged infrastructure operator can observe, confidential computing extends these protections to data in use.

## Demonstrations and access

Several of these decisions can be examined in public. [One mailing, four recipients](https://vordur.ai/demo/vordur_delivery_demo) follows the illustration above, and [The last instant before a payment](https://vordur.ai/demo/vordur_payment_demo) follows an approved payment to the bank. The [system map](https://vordur.ai/demo/vordur_surface_map) arranges the other demonstrations by the stage of a request at which each decision is made, and the [guides](https://vordur.ai/docs/mechanisms/) vary one fact at a time. Each shows a decision and its outcome. How the controls work together in a running system is shown in private demonstrations.

Vörður is proprietary and its source is private. Technical documentation and the evaluation record, which includes independent audit reports, are available under confidentiality; so is a demonstration built around an institution's own scenario. Inquiries should be directed to [Michael Coen](mailto:michael.coen@vordur.ai).
