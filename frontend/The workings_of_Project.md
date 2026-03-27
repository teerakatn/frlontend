จากไฟล์ Frontend.pdf สิ่งที่ต้องพัฒนาด้าน frontend มีประมาณนี้ครับ

ทำระบบ frontend สำหรับ User + Department + Address โดยใช้ 1 framework จาก Vue / React / Angular
เชื่อมต่อ API ที่ http://localhost:4000
รองรับโครงสร้าง response แบบ nested object คือ department และ address
รองรับกรณีข้อมูล null ให้แสดงผลเหมาะสม ไม่พัง
หน้าผู้ใช้ (Users)

แสดงรายการ users จาก GET /users
แสดง first_name, last_name, age, gender, email, phone
แสดง department.name
ถ้า department = null ให้แสดงข้อความประมาณ “ไม่มีแผนก” หรือ badge แทน
แสดง address โดยอย่างน้อยมี province
ถ้า address = null ให้แสดงข้อความประมาณ “ไม่มีที่อยู่”
รองรับ pagination จาก pagination object ใน response
กดดูรายละเอียด user รายคนได้จาก GET /users/:id
หน้า detail ต้องแสดงข้อมูลครบทุก field
ค้นหา / กรอง / เรียงลำดับ

ค้นหาจาก first_name, last_name, email
search ต้องมี debounce 300ms
filter ตาม gender=male/female/unspecified
filter ตาม department_id ผ่าน dropdown ที่โหลดจาก GET /departments
ถ้าเลือก “ทั้งหมด” ต้องไม่ส่ง query param ของ filter นั้น
sort ตามค่าเหล่านี้:
u.first_name
u.last_name
u.age
u.created_at
d.name
เมื่อเปลี่ยน filter หรือ sort ต้อง reset page กลับไปหน้า 1
เพิ่ม / แก้ไข / ลบ User

มี form สำหรับ create/edit user
field ที่ต้องมี:
first_name
last_name
age
gender แบบ dropdown
email
phone แบบ optional
department_id แบบ dropdown และ optional
ต้องมี option “ไม่มีแผนก”
มี section ของ address แบบ optional
address ต้องเปิด/ปิดได้ และมี fields:
house_no
street
district
province
postal_code
ตอน create ต้องส่ง address ได้
ตอน update ต้องแก้ address ได้
ตอน update ถ้าส่ง address = null ต้องรองรับการลบ address
ตอน delete ต้องมี confirmation dialog โดยแสดงชื่อ user ในข้อความยืนยันลบ
หน้า Departments

แสดงรายการ departments จาก GET /departments
แสดง user_count ของแต่ละแผนกเป็น badge/card
กดเข้าไปดูรายละเอียดแต่ละแผนกได้จาก GET /departments/:id
ในหน้า detail ของ department ต้องแสดงรายชื่อ users ภายในแผนกนั้น
กดที่ user ใน department แล้ว navigate ไปหน้า detail user ได้
ต้องเข้าใจความต่างของข้อมูลจาก LEFT JOIN กับ INNER JOIN
user_count ใน /departments
users array ใน /departments/:id
State และการเชื่อม API

sync state กับ query params
หลัง CRUD แล้ว list ต้องอัปเดตโดยไม่ reload หน้า
แยก API layer/service ชัดเจน เช่น userService และ departmentService
UI/UX และการแสดงผล

แสดงค่า null เป็น - หรือ badge/ข้อความที่เหมาะสม
แสดง gender เป็น badge สี
แสดง address เป็น block ที่อ่านง่าย
รองรับ responsive UI
Validation และสถานะหน้าจอ

validation ต้องสอดคล้องกับ backend rules
postal_code ต้องเป็นเลข 5 หลัก
ต้องมี Loading state
ต้องมี Empty state
ต้องมี Error state
ครอบคลุมทั้งหน้า Users และ Departments
สิ่งที่ระบบต้องส่งมอบ

GitHub Repository URL
source code
.env.example
README.md