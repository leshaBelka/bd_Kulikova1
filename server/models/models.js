// server/models/models.js
const sequelize = require('../db')
const { DataTypes } = require('sequelize')

const User = sequelize.define('user', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    email: { type: DataTypes.STRING, unique: true },
    password: { type: DataTypes.STRING },
    role: { type: DataTypes.STRING, defaultValue: 'USER' },
})

const Cards = sequelize.define('cards', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    img: { type: DataTypes.STRING, allowNull: false },
    title: { type: DataTypes.STRING },
    text: { type: DataTypes.STRING },
    link: { type: DataTypes.STRING }
})

const Karusel = sequelize.define('karusel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, unique: true },
    img: { type: DataTypes.STRING, allowNull: false },
    title: { type: DataTypes.STRING, allowNull: false },
})

const Galeri = sequelize.define('galeri', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, unique: true, allowNull: false },
    img: { type: DataTypes.STRING, allowNull: false },
    article: { type: DataTypes.STRING, allowNull: false },
    price: { type: DataTypes.STRING, allowNull: false },
    link: { type: DataTypes.STRING }
})

const Painting = sequelize.define('painting', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },   
    title: { type: DataTypes.STRING, allowNull: false },
    year: { type: DataTypes.STRING },
    size: { type: DataTypes.STRING },
    material: { type: DataTypes.STRING },
    description: { type: DataTypes.TEXT },
    details: { type: DataTypes.TEXT },
    galeriId: { 
        type: DataTypes.INTEGER, 
        allowNull: false,
        references: {
            model: Galeri,
            key: 'id'
        }
    }
});

// Новая модель для миниатюр
const Miniature = sequelize.define('miniature', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    url: { type: DataTypes.STRING, allowNull: false },
    paintingId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Painting,
            key: 'id'
        }
    }
});

// Определение зависимостей между моделями
User.hasMany(Cards)
User.hasMany(Karusel)
User.hasMany(Galeri)
User.hasMany(Painting)
User.hasMany(Miniature)

Cards.belongsTo(User)
Karusel.belongsTo(User)
Galeri.belongsTo(User)
Painting.belongsTo(User)
Miniature.belongsTo(User)

// Связь один-к-одному между Galeri и Painting
Galeri.hasOne(Painting, { 
    foreignKey: 'galeriId', 
    onDelete: 'CASCADE',
    as: 'painting'
})
Painting.belongsTo(Galeri, { 
    foreignKey: 'galeriId',
    as: 'galeri'
})

// Связь один-ко-многим между Painting и Miniature
Painting.hasMany(Miniature, {
    foreignKey: 'paintingId',
    onDelete: 'CASCADE',
    as: 'miniatures'
})
Miniature.belongsTo(Painting, {
    foreignKey: 'paintingId',
    as: 'painting'
})

module.exports = {
    User,
    Cards,
    Karusel,
    Galeri,
    Painting,
    Miniature
}