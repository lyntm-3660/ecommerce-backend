import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/users/users.service';
import { CartService } from 'src/cart/cart.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UserRole } from '../users/entities/user.entity';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private cartService: CartService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, username, password } = registerDto;

    // kiểm tra xem email đã tồn tại chưa
    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('Email đã được sử dụng');
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // tạo user mới
    const user = await this.usersService.create({
      email,
      username,
      password: hashedPassword,
      role: UserRole.CUSTOMER, // mặc định role là CUSTOMER
    });

    // generate JWT token
    const token = await this.generateToken(user.id, user.email, user.role);

    // lưu token vào database
    await this.usersService.updateRefreshToken(user.id, token.refreshToken);

    // Tự động tạo cart cho user với role CUSTOMER
    if (user.role === UserRole.CUSTOMER) {
      try {
        console.log(`🛒 Creating cart for user ${user.id}...`);
        const cart = await this.cartService.createCart(user.id);
        console.log(`✅ Cart created for user ${user.id}:`, cart);
      } catch (error) {
        console.error(`❌ Error creating cart for user ${user.id}:`, error);
        console.error('Error details:', error.message);
        console.error('Error stack:', error.stack);
        // Không throw error để không làm gián đoạn quá trình đăng ký
      }
    }

    // Trả về thông tin user và token
    return {
      message: 'Đăng ký thành công',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
    };
  }

  // Đăng nhập
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // tìm user theo email
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }

    // kiểm tra mật khẩu
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }

    // generate JWT token
    const token = await this.generateToken(user.id, user.email, user.role);

    // lưu token vào database ( ghi đè refresh token cũ nếu có)
    await this.usersService.updateRefreshToken(user.id, token.refreshToken);

    // Trả về thông tin user và token
    return {
      message: 'Đăng nhập thành công',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
    };
  }

  // Làm mới token
  async refreshToken(userId: number, refreshToken: string) {
    const user = await this.usersService.findOneWithRefreshToken(userId);
    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('Vui lòng đăng nhập lại');
    }

    // kiểm tra refresh token
    const isRefreshTokenValid = await bcrypt.compare(
      refreshToken,
      user.refreshToken,
    );
    if (!isRefreshTokenValid) {
      throw new UnauthorizedException('Vui lòng đăng nhập lại');
    }

    //generate JWT token mới
    const token = await this.generateToken(user.id, user.email, user.role);
    await this.usersService.updateRefreshToken(user.id, token.refreshToken);

    return {
      message: 'Làm mới token thành công',
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
    };

    // const accessToken = await this.jwtService.signAsync({
    //   sub: user.id,
    //   email: user.email,
    //   role: user.role,
    // }, {
    //   expiresIn: '15m'
    // });
    // // KHÔNG update RefreshToken (Strategy 1)
    // return {
    //   message: 'Làm mới token thành công',
    //   accessToken,
    //   refreshToken, // Trả về RefreshToken cũ
    // };
  }

  //Đăng xuất
  async logout(userId: number) {
    try {
      console.log('=== LOGOUT DEBUG ===');
      console.log('userId from JWT:', userId);
      console.log('typeof userId:', typeof userId);
      
      // userId từ JWT token đã là string (UUID)
      console.log('Calling updateRefreshToken with userId:', userId);
      // xóa refresh token trong database
      await this.usersService.updateRefreshToken(userId, null);
      console.log('updateRefreshToken completed successfully');
      
      return {
        message: 'Đăng xuất thành công',
      };
    } catch (error) {
      console.error('Logout error details:', error);
      throw error;
    }
  }

  // Hàm tạo JWT token
  private async generateToken(userId: number, email: string, role: UserRole) {
    const payload = { sub: userId.toString(), email, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        expiresIn: '15m',
        secret: process.env.JWT_SECRET,
      }),
      this.jwtService.signAsync(payload, {
        expiresIn: '7d',
        secret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
      }),
    ]);

    return {
      accessToken, //Xác thực và truy cập tài nguyên
      refreshToken, //Làm mới token khi hết hạn
    };
  }
}
