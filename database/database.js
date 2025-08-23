/**
 * Database Manager (Laravel-inspired)
 * In-memory database simulation for the gym management system
 */

const bcrypt = require('bcryptjs');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');

class Database {
  constructor() {
    this.users = [];
    this.members = [];
    this.trainers = [];
    this.equipment = [];
    this.memberships = [];
    this.membershipPlans = [];
    this.payments = [];
    this.classes = [];
    this.classSchedules = [];
    this.classBookings = [];
    this.attendance = [];
    this.equipmentMaintenance = [];
  }

  async init() {
    console.log('Initializing Muscle Legends Database...');
    
    // Create default membership plans
    await this.seedMembershipPlans();
    
    // Create default admin user
    await this.seedAdminUser();
    
    // Create sample equipment
    await this.seedEquipment();
    
    // Create sample trainers
    await this.seedTrainers();
    
    // Create sample members
    await this.seedMembers();
    
    // Create sample classes
    await this.seedClasses();
    
    console.log('Database seeded successfully!');
  }

  async seedAdminUser() {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const admin = {
      id: uuidv4(),
      name: 'System Administrator',
      email: 'admin@musclelegends.com',
      password: hashedPassword,
      role: 'admin',
      phone: '+1234567890',
      avatar: 'https://placehold.co/150x150?text=Admin+Avatar',
      created_at: new Date(),
      updated_at: new Date()
    };
    
    this.users.push(admin);
    console.log('✅ Admin user created: admin@musclelegends.com / admin123');
  }

  async seedMembershipPlans() {
    const plans = [
      {
        id: uuidv4(),
        name: 'Basic',
        description: 'Access to gym equipment during regular hours',
        price: 29.99,
        duration_months: 1,
        features: ['Gym Access', 'Locker Room', 'Basic Equipment'],
        is_active: true,
        created_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Premium',
        description: 'Full access with group classes and extended hours',
        price: 49.99,
        duration_months: 1,
        features: ['24/7 Gym Access', 'Group Classes', 'Personal Locker', 'Guest Passes'],
        is_active: true,
        created_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Elite',
        description: 'All premium features plus personal training sessions',
        price: 99.99,
        duration_months: 1,
        features: ['Everything in Premium', 'Personal Training (2 sessions/month)', 'Nutrition Consultation', 'Priority Booking'],
        is_active: true,
        created_at: new Date()
      }
    ];
    
    this.membershipPlans = plans;
    console.log('✅ Membership plans created');
  }

  async seedEquipment() {
    const equipment = [
      {
        id: uuidv4(),
        name: 'Treadmill Pro X1',
        category: 'Cardio',
        brand: 'FitnessTech',
        model: 'PTX-2024',
        serial_number: 'FT-TM-001',
        purchase_date: '2024-01-15',
        warranty_expiry: '2027-01-15',
        status: 'active',
        last_maintenance: '2024-11-01',
        next_maintenance: '2024-12-01',
        location: 'Cardio Zone A',
        image: 'https://placehold.co/400x300?text=Treadmill+Pro+X1',
        notes: 'High-performance treadmill with heart rate monitoring'
      },
      {
        id: uuidv4(),
        name: 'Power Rack Station',
        category: 'Strength',
        brand: 'IronForce',
        model: 'PRS-500',
        serial_number: 'IF-PR-002',
        purchase_date: '2024-02-20',
        warranty_expiry: '2029-02-20',
        status: 'active',
        last_maintenance: '2024-10-15',
        next_maintenance: '2024-11-15',
        location: 'Free Weights Area',
        image: 'https://placehold.co/400x300?text=Power+Rack+Station',
        notes: 'Heavy-duty power rack with safety bars and pull-up attachment'
      },
      {
        id: uuidv4(),
        name: 'Elliptical Trainer',
        category: 'Cardio',
        brand: 'CardioMax',
        model: 'CM-E3000',
        serial_number: 'CM-ET-003',
        purchase_date: '2024-03-10',
        warranty_expiry: '2027-03-10',
        status: 'maintenance',
        last_maintenance: '2024-11-10',
        next_maintenance: '2024-11-20',
        location: 'Cardio Zone B',
        image: 'https://placehold.co/400x300?text=Elliptical+Trainer',
        notes: 'Low-impact cardio machine, currently under maintenance'
      }
    ];
    
    this.equipment = equipment;
    console.log('✅ Equipment data created');
  }

  async seedTrainers() {
    const trainers = [
      {
        id: uuidv4(),
        user_id: await this.createUser('John Doe', 'john@musclelegends.com', 'trainer123', 'trainer'),
        specializations: ['Weight Training', 'HIIT', 'Strength Conditioning'],
        certifications: ['NASM-CPT', 'ACSM', 'Crossfit Level 1'],
        experience_years: 5,
        hourly_rate: 75.00,
        bio: 'Experienced personal trainer specializing in strength training and conditioning',
        availability: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        rating: 4.8,
        total_clients: 25,
        image: 'https://placehold.co/200x200?text=Trainer+John',
        is_active: true,
        created_at: new Date()
      },
      {
        id: uuidv4(),
        user_id: await this.createUser('Sarah Johnson', 'sarah@musclelegends.com', 'trainer123', 'trainer'),
        specializations: ['Yoga', 'Pilates', 'Flexibility Training'],
        certifications: ['RYT-500', 'Pilates Method Alliance', 'NASM-CPT'],
        experience_years: 7,
        hourly_rate: 85.00,
        bio: 'Certified yoga instructor and wellness coach focused on mind-body connection',
        availability: ['Monday', 'Wednesday', 'Friday', 'Saturday', 'Sunday'],
        rating: 4.9,
        total_clients: 30,
        image: 'https://placehold.co/200x200?text=Trainer+Sarah',
        is_active: true,
        created_at: new Date()
      }
    ];
    
    this.trainers = trainers;
    console.log('✅ Trainer data created');
  }

  async seedMembers() {
    const members = [
      {
        id: uuidv4(),
        user_id: await this.createUser('Mike Wilson', 'mike@email.com', 'member123', 'member'),
        membership_id: this.membershipPlans[1].id, // Premium plan
        member_number: 'ML-001',
        date_of_birth: '1990-05-15',
        emergency_contact_name: 'Jennifer Wilson',
        emergency_contact_phone: '+1987654321',
        medical_conditions: 'None',
        fitness_goals: 'Weight loss and muscle building',
        height: '5\'10"',
        weight: '180 lbs',
        membership_start: '2024-01-01',
        membership_end: '2024-12-31',
        qr_code: 'ML001-QR-CODE',
        status: 'active',
        image: 'https://placehold.co/200x200?text=Member+Mike',
        created_at: new Date()
      },
      {
        id: uuidv4(),
        user_id: await this.createUser('Lisa Chen', 'lisa@email.com', 'member123', 'member'),
        membership_id: this.membershipPlans[2].id, // Elite plan
        member_number: 'ML-002',
        date_of_birth: '1988-08-22',
        emergency_contact_name: 'David Chen',
        emergency_contact_phone: '+1876543210',
        medical_conditions: 'None',
        fitness_goals: 'Marathon training and endurance',
        height: '5\'6"',
        weight: '135 lbs',
        membership_start: '2024-02-01',
        membership_end: '2025-01-31',
        qr_code: 'ML002-QR-CODE',
        status: 'active',
        image: 'https://placehold.co/200x200?text=Member+Lisa',
        created_at: new Date()
      }
    ];
    
    this.members = members;
    console.log('✅ Member data created');
  }

  async seedClasses() {
    const classes = [
      {
        id: uuidv4(),
        name: 'HIIT Blast',
        description: 'High-intensity interval training for maximum calorie burn',
        trainer_id: this.trainers[0].id,
        duration_minutes: 45,
        max_capacity: 15,
        difficulty_level: 'Intermediate',
        equipment_needed: ['Dumbbells', 'Kettlebells', 'Yoga Mats'],
        image: 'https://placehold.co/600x400?text=HIIT+Blast+Class',
        is_active: true,
        created_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Zen Yoga Flow',
        description: 'Relaxing yoga session focusing on flexibility and mindfulness',
        trainer_id: this.trainers[1].id,
        duration_minutes: 60,
        max_capacity: 12,
        difficulty_level: 'Beginner',
        equipment_needed: ['Yoga Mats', 'Blocks', 'Straps'],
        image: 'https://placehold.co/600x400?text=Zen+Yoga+Flow+Class',
        is_active: true,
        created_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Strength & Power',
        description: 'Advanced weightlifting and powerlifting techniques',
        trainer_id: this.trainers[0].id,
        duration_minutes: 50,
        max_capacity: 8,
        difficulty_level: 'Advanced',
        equipment_needed: ['Barbells', 'Power Rack', 'Weight Plates'],
        image: 'https://placehold.co/600x400?text=Strength+Power+Class',
        is_active: true,
        created_at: new Date()
      }
    ];
    
    this.classes = classes;
    console.log('✅ Class data created');
  }

  async createUser(name, email, password, role) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      id: uuidv4(),
      name,
      email,
      password: hashedPassword,
      role,
      phone: '+1234567890',
      avatar: `https://placehold.co/150x150?text=${encodeURIComponent(name)}`,
      email_verified_at: new Date(),
      created_at: new Date(),
      updated_at: new Date()
    };
    
    this.users.push(user);
    return user.id;
  }

  // Laravel-style query methods
  async findUser(condition) {
    return this.users.find(user => {
      if (typeof condition === 'string') {
        return user.id === condition;
      }
      return Object.keys(condition).every(key => user[key] === condition[key]);
    });
  }

  async findMember(condition) {
    return this.members.find(member => {
      if (typeof condition === 'string') {
        return member.id === condition;
      }
      return Object.keys(condition).every(key => member[key] === condition[key]);
    });
  }

  async getMemberWithUser(memberId) {
    const member = await this.findMember(memberId);
    if (member) {
      const user = await this.findUser(member.user_id);
      return { ...member, user };
    }
    return null;
  }

  async getTrainerWithUser(trainerId) {
    const trainer = this.trainers.find(t => t.id === trainerId);
    if (trainer) {
      const user = await this.findUser(trainer.user_id);
      return { ...trainer, user };
    }
    return null;
  }

  async getAllMembersWithUsers() {
    const membersWithUsers = [];
    for (const member of this.members) {
      const user = await this.findUser(member.user_id);
      const plan = this.membershipPlans.find(p => p.id === member.membership_id);
      membersWithUsers.push({
        ...member,
        user,
        membershipPlan: plan
      });
    }
    return membersWithUsers;
  }

  async getAllTrainersWithUsers() {
    const trainersWithUsers = [];
    for (const trainer of this.trainers) {
      const user = await this.findUser(trainer.user_id);
      trainersWithUsers.push({
        ...trainer,
        user
      });
    }
    return trainersWithUsers;
  }

  async getAllClassesWithTrainers() {
    const classesWithTrainers = [];
    for (const gymClass of this.classes) {
      const trainer = await this.getTrainerWithUser(gymClass.trainer_id);
      classesWithTrainers.push({
        ...gymClass,
        trainer
      });
    }
    return classesWithTrainers;
  }

  async createMember(memberData) {
    const member = {
      id: uuidv4(),
      ...memberData,
      member_number: `ML-${String(this.members.length + 1).padStart(3, '0')}`,
      qr_code: `ML${String(this.members.length + 1).padStart(3, '0')}-QR-CODE`,
      status: 'active',
      created_at: new Date(),
      updated_at: new Date()
    };
    
    this.members.push(member);
    return member;
  }

  async createPayment(paymentData) {
    const payment = {
      id: uuidv4(),
      ...paymentData,
      payment_date: new Date(),
      created_at: new Date(),
      updated_at: new Date()
    };
    
    this.payments.push(payment);
    return payment;
  }

  async recordAttendance(memberId) {
    const attendance = {
      id: uuidv4(),
      member_id: memberId,
      check_in_time: new Date(),
      check_out_time: null,
      date: moment().format('YYYY-MM-DD'),
      created_at: new Date()
    };
    
    this.attendance.push(attendance);
    return attendance;
  }

  async getRecentAttendance(limit = 10) {
    return this.attendance
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, limit);
  }

  async getAttendanceByMember(memberId) {
    return this.attendance.filter(att => att.member_id === memberId);
  }

  async getDashboardStats() {
    const totalMembers = this.members.filter(m => m.status === 'active').length;
    const totalTrainers = this.trainers.filter(t => t.is_active).length;
    const totalEquipment = this.equipment.length;
    const activeEquipment = this.equipment.filter(e => e.status === 'active').length;
    
    const todayAttendance = this.attendance.filter(att => 
      moment(att.check_in_time).format('YYYY-MM-DD') === moment().format('YYYY-MM-DD')
    ).length;
    
    const thisMonthRevenue = this.payments
      .filter(p => moment(p.payment_date).month() === moment().month())
      .reduce((sum, p) => sum + p.amount, 0);
    
    return {
      totalMembers,
      totalTrainers,
      totalEquipment,
      activeEquipment,
      todayAttendance,
      thisMonthRevenue,
      equipmentUtilization: Math.round((activeEquipment / totalEquipment) * 100)
    };
  }

  // Simulate Laravel Eloquent relationships
  async with(model, relations) {
    // This would handle eager loading in a real Laravel app
    return model;
  }
}

// Export singleton instance (Laravel-style)
module.exports = new Database();