
const employees = [
  { name: 'Neil', department: 'IT', salary: 50000, experience: 2 },
  { name: 'Kimberly', department: 'IT', salary: 75000, experience: 5 },
  { name: 'Reny', department: 'IT', salary: 60000, experience: 10 },
  { name: 'Belle', department: 'IT', salary: 90000, experience: 1 },
  { name: 'Karyl', department: 'IT', salary: 80000, experience: 3 }
];

const calculateAverageSalary = (employeeList) => {
  console.log("--- Calculating Average Salary ---");

  let totalSalary = 0;
  for (let i = 0; i < employeeList.length; i++) {
    totalSalary = totalSalary + employeeList[i].salary;
  }

  const average = totalSalary / employeeList.length;
  console.log(`The total salary is: ${totalSalary}`);
  console.log(`The number of employees is: ${employeeList.length}`);
  console.log(`So the average salary is: ${average.toFixed(2)}`);
  return average;
};

const filterByDepartment = (employeeList, deptName) => {
  console.log(`\n--- Filtering by Department: ${deptName} ---`);

  const filteredStaff = [];
  for (const emp of employeeList) {
    if (emp.department === deptName) {
      filteredStaff.push(emp);
    }
  }

  console.log(`Found ${filteredStaff.length} employees in ${deptName}.`);
  return filteredStaff;
};

const findMostExperienced = (employeeList) => {
  console.log("\n--- Finding Most Experienced Employee  ---");

  let mostExpEmployee = employeeList[0];
  
  for (let i = 1; i < employeeList.length; i++) {
    const currentEmployee = employeeList[i];
    
    if (currentEmployee.experience > mostExpEmployee.experience) {
      mostExpEmployee = currentEmployee;
    }
  }

  console.log(`The most experienced person is ${mostExpEmployee.name} with ${mostExpEmployee.experience} years!`);
  return mostExpEmployee;
};

const groupByExperience = (employeeList) => {
  console.log("\n--- Grouping Employees by Experience Level  ---");
  
  const groups = {
    junior: [],
    mid: [],
    senior: []
  };

  for (const employee of employeeList) {
    const years = employee.experience;

    if (years <= 2) {
      groups.junior.push(employee.name);
    } else if (years <= 7) {
      groups.mid.push(employee.name);
    } else {
      groups.senior.push(employee.name);
    }
  }

  console.log('--- Groups Summary ---');
  console.log(`Junior (<= 2 yrs): ${groups.junior.join(', ')}`);
  console.log(`Mid (3-7 yrs): ${groups.mid.join(', ')}`);
  console.log(`Senior (8+ yrs): ${groups.senior.join(', ')}`);
  
  return groups;
};

const fetchNewHires = () => {
  console.log('\n--- Simulating New Hire Fetching... (Wait for it...)  ---');
  
  const newHiresData = [
    { name: 'Frank', department: 'Marketing', salary: 65000, experience: 0 },
    { name: 'Grace', department: 'IT', salary: 70000, experience: 4 }
  ];

  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('...Data received! ');
      resolve(newHiresData);
    }, 2000);
  });
};

const updateEmployeeList = async () => {
  console.log(`\n--- Current total employees: ${employees.length} ---`);
  
  const newStaff = await fetchNewHires();

  console.log(`Adding ${newStaff.length} new employees...`);
  
  for (const hire of newStaff) {
    employees.push(hire);
  }

  console.log('Update complete! 🎉');
  console.log(`--- New total employees: ${employees.length} ---`);
  
  console.log("New full list:", employees);
};

console.log("--- Starting Employee Management System ---");
console.log("Initial Employee List:", employees);
console.log("-----------------------------------------");

calculateAverageSalary(employees);

const hrStaff = filterByDepartment(employees, 'HR');
console.log("HR Staff:", hrStaff);

findMostExperienced(employees);

groupByExperience(employees);

updateEmployeeList(); 