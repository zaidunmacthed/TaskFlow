
const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Task title is required'],
            trim: true,
            minlength: [3, 'Title must be at least 3 characters'],
            maxlength: [100, 'Title cannot exceed 100 characters']
        },

        description: {
            type: String,
            trim: true,
            default: '',
            maxlength: [500, 'Description cannot exceed 500 characters']
        },

        status: {
            type: String,
            enum: {
                values: ['pending', 'in-progress', 'completed'],
                message: 'Invalid task status'
            },
            default: 'pending'
        },

        priority: {
            type: String,
            enum: {
                values: ['low', 'medium', 'high'],
                message: 'Invalid task priority'
            },
            default: 'medium'
        },

        dueDate: {
            type: Date,
            validate: {
                validator: function(value) {
                    return !value || !isNaN(value.getTime());
                },
                message: 'Invalid due date'
            }
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Task must belong to a user']
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
