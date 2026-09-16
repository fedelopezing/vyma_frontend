const fs = require("fs");

try {
  const data = JSON.parse(fs.readFileSync("./swagger.json", "utf8"));
  const staffMember =
    data.components?.schemas?.StaffMemberResponseDto || data.components?.schemas?.StaffDto;
  const createStaff = data.components?.schemas?.CreateStaffMemberDto;
  const paginated = data.components?.schemas?.PaginatedStaffResponseDto;

  console.log(
    JSON.stringify(
      {
        staffMember,
        createStaff,
        paginated,
      },
      null,
      2,
    ),
  );
} catch (e) {
  console.error(e);
}
