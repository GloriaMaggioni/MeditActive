// logica relativa ai dati deli intervalli dei goals

import pool from "../config/db.js";
import checkId from "../utils/checkId.js";


const checkDate = (data_inizio, data_fine) =>{

   
    if(!data_inizio || !data_fine){
        return 'Data not correct: insert date of beginning and date of ending'
    }else if(isNaN(new Date(data_inizio)) || isNaN(new Date(data_fine))){
        return 'Date not valid. Use only numbers and used this date format : YYYY-MM-DD'
    }else if(data_fine < data_inizio){
         return 'Insert valid data: date not valid.The end date must be later than the start date'
    }
}


// method to take all of intervals    // GET 
 const getAllIntervals = async (req,res, next) =>{
    try{
        const {goal_id, data_inizio, data_fine} = req.query;
        const conditions = [];
        const values= [];

             if(goal_id ){
                conditions.push('intervalli.id IN (SELECT intervallo_id FROM tabellaPonte WHERE goal_id = ?)');
                values.push(goal_id)
             }
             if(data_inizio){
                conditions.push('intervalli.data_inizio >=?');
                values.push(data_inizio)
             }
             if(data_fine ){
                conditions.push('intervalli.data_fine <=?');
                values.push(data_fine)
             };

             let query = `
               SELECT intervalli.id, tabellaPonte.goal_id, intervalli.data_inizio, intervalli.data_fine,  intervalli.user_id
               FROM intervalli
               LEFT JOIN tabellaPonte ON intervalli.id = tabellaPonte.intervallo_id 
             `;

             if(conditions.length > 0){
                query += ` WHERE ${conditions.join(' AND ')}`
              }

         const [rows] = await pool.execute(query, values);
         

         const result = [];

         rows.forEach(item =>{
           let trovato =  result.find( intervallo =>{ 
                return intervallo.id === item.id    
           });

             // per intervalli
            if(trovato === undefined){
                    trovato = {
                        id: item.id,
                        dataInizio: item.data_inizio,
                        dataFine: item.data_fine,
                        userId : item.user_id,
                        goals: [],
                    }
                    result.push(trovato)
             };
            
             //x goals
            if(item.goal_id !== null){
                trovato.goals.push(item.goal_id)
             }
         })
         res.status(200).json(result);

    }catch(error){
       next(error)
    }
 } ; 


 //GET ID
 const getIntervalsById = async (req,res, next) =>{
    try{
        const intervalloId = req.params.id;
        const controlId = checkId(intervalloId);


        if (controlId){
            return next(controlId)
        }
        const [rows] = await pool.execute('SELECT * FROM intervalli WHERE id = ?', [intervalloId]);

        if(rows.length === 0){
            res.status(404).json({
                error: 'Interval not found'
            })
            return;
        }

        res.status(200).json(rows[0]);
    }catch(error){
       next(error);
    }
 };   


 // method to creare a new interval    // POST
 const createNewInterval = async (req,res, next) =>{
    try{
        const {data_inizio, data_fine,user_id} = req.body;
        const validateDate = checkDate(data_inizio, data_fine);

        if( !user_id){
            res.status(400).json({
                error: "Missing  user_id"
            })
        }else if(validateDate){
            res.status(400).json({
                error : validateDate
            })

        }else{
            const [newIntervallo] = await pool.execute('INSERT INTO intervalli (data_inizio,data_fine, user_id) VALUES (?,?,?) ', [data_inizio, data_fine, user_id]);
            res.status(201).json({
                id: newIntervallo.insertId,
                data_inizio: data_inizio,
                data_fine : data_fine,
                user_id: user_id
            });
        };

    }catch(error){
       next(error);
    }
 };

  //PATCH
 const updateIntervals = async (req,res, next) =>{
    try{
        const {data_inizio, data_fine} = req.body;
        const {id} = req.params;

        let validaDate = checkDate(data_inizio, data_fine)

        if(validaDate){
            res.status(400).json({
                error : validaDate
            })
        }else{
            const [result] = await pool.execute('UPDATE intervalli SET data_inizio =?, data_fine =? WHERE id= ?', [data_inizio,data_fine, id]);

          if(result.affectedRows === 0){
                 res.status(404).json({
                     error: 'Data not found'
                })
            }else{
                res.status(200).json({
                    message:  'Update completed successfully'
                })
            }
        };
       
    }catch(error){
        next(error)
    }
  } ;

 // DELETE
 const deleteIntervals = async (req,res, next) =>{
    try{
        const intervalloId = req.params.id;
        const [result] = await pool.execute('DELETE  FROM intervalli WHERE id =?', [intervalloId]);
        
        if(result.affectedRows === 0){
            res.status(404).json({
                error : "Interval id not found"
            })
          
        }else {  
            res.status(200).json({
              message: 'Interval eliminated succeffully'
            })
        }
    } catch(err){
        if (err.code === 'ER_ROW_IS_REFERENCED_2'){
            res.status(409).json({
                error: 'Cannot deleted this interval: it has linked goals'
            })
        }else {
             res.status(500).json({
            error: 'Error during the elimination of the selected interval'
        })
        }
       
    }
 } ;



  

export default  {getAllIntervals,createNewInterval, getIntervalsById, updateIntervals, deleteIntervals};





