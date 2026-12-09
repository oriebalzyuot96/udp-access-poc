// Wiring between pages and the approvals inbox: links to an item, items sent back, inbox notes, shares and registrations.
module.exports = [
['wiring.openApproval','Open approval {id}','فتح طلب الاعتماد {id}'],
['wiring.openItem','Open the item','فتح العنصر'],
['wiring.sentBack.changes','The approver asked for changes. Edit the version and submit it again.','طلب المعتمِد تعديلات. عدّل الإصدار ثم أرسله مرة أخرى.'],
['wiring.sentBack.rejected','The approver rejected this version. You can change it and submit it again.','رفض المعتمِد هذا الإصدار. يمكنك تعديله وإرساله مرة أخرى.'],
['wiring.sentBack.withdrawn','You withdrew this version from approval. It is a draft again.','سحبت هذا الإصدار من الاعتماد، فعاد مسودة.'],
['wiring.policy.inInbox','This version waits in the approvals inbox for a second administrator of the domain (and Information Security for a high-sensitivity permission).','ينتظر هذا الإصدار في صندوق الموافقات اعتماد مسؤول ثانٍ في النطاق (وأمن المعلومات إذا كانت الصلاحية عالية الحساسية).'],
['wiring.birthright.inInbox','This version is approved in the approvals inbox: a second administrator of the domain, and Information Security for a high-risk role.','يُعتمد هذا الإصدار في صندوق الموافقات: مسؤول ثانٍ في النطاق، وأمن المعلومات للدور عالي الخطورة.'],
['wiring.birthright.inInboxMaker','Sent for approval. The approvers decide in the approvals inbox; you cannot approve your own rule.','أُرسلت للاعتماد. يقرّر المعتمِدون في صندوق الموافقات، ولا يمكنك اعتماد قاعدتك.'],
['wiring.portal.inInbox','Requests for an external portal wait in the approvals inbox for Information Security.','تنتظر طلبات البوابات الخارجية اعتماد أمن المعلومات في صندوق الموافقات.'],
['wiring.share.refusedNote','The data owner refused the share on the business task page.','رفض مالك البيانات المشاركة من صفحة مهمة العمل.'],
['wiring.portal.refusedNote','Information Security refused the external entry on the portal groups page.','رفض أمن المعلومات الإدخال الخارجي من صفحة مجموعات البوابات.'],
];
